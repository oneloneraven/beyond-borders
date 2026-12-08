import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../src/worker';

const env = {
  APP_ENV: 'test',
  RELEASE_VERSION: 'v1.2.3',
  ASSETS: { fetch: async () => new Response('asset') },
};

afterEach(() => vi.restoreAllMocks());

describe('worker', () => {
  it('reports the environment and release on /api/health', async () => {
    const response = await worker.fetch(new Request('https://example.test/api/health'), env);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ ok: true, environment: 'test', version: 'v1.2.3' });
  });

  it('reports an unreleased build when there is no release version', async () => {
    const response = await worker.fetch(new Request('https://example.test/api/health'), {
      ...env,
      RELEASE_VERSION: undefined,
    });
    expect(await response.json()).toMatchObject({ version: 'unreleased' });
  });

  it('serves everything else from the static assets', async () => {
    const response = await worker.fetch(new Request('https://example.test/'), env);
    expect(await response.text()).toBe('asset');
  });

  it('logs and measures each request by its route template, never its path', async () => {
    const logged = vi.spyOn(console, 'log').mockImplementation(() => {});
    const REQUESTS = { writeDataPoint: vi.fn() };
    for (const path of ['/api/health', '/api/other/secret?q=secret']) {
      await worker.fetch(new Request(`https://wearebeyondborders.com${path}`), {
        ...env,
        REQUESTS,
      });
    }
    const routes = ['/api/health', 'other'];
    const lines = logged.mock.calls.map(([line]) => JSON.parse(String(line)));
    expect(lines.map((line) => line.route)).toEqual(routes);
    const points = REQUESTS.writeDataPoint.mock.calls.map(([point]) => point);
    expect(points.map((point) => point.blobs[0])).toEqual(routes);
    expect(JSON.stringify([lines, points])).not.toMatch(/secret/);
  });

  it('answers an uncaught error with a reference, without logging its message', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      ...env,
      ASSETS: {
        fetch: async (): Promise<Response> => {
          throw new Error('secret detail');
        },
      },
    };
    const response = await worker.fetch(new Request('https://wearebeyondborders.com/'), broken);
    expect(response.status).toBe(500);
    expect(await response.text()).toMatch(/quote this reference: [0-9a-f-]{36}/);
    expect(JSON.stringify(errors.mock.calls)).not.toContain('secret detail');
  });

  it('writes request metrics to beyond_borders_requests in every environment, previews included', () => {
    const config = JSON.parse(
      readFileSync(resolve(process.cwd(), 'wrangler.jsonc'), 'utf8')
        .replace(/^\s*\/\/.*$/gm, '')
        .replace(/,(\s*[}\]])/g, '$1'),
    );
    const scopes = { top: config, ...config.env, previews: config.env.preview.previews };
    for (const [name, scope] of Object.entries(scopes)) {
      expect(
        (scope as { analytics_engine_datasets?: unknown }).analytics_engine_datasets,
        name,
      ).toEqual([{ binding: 'REQUESTS', dataset: 'beyond_borders_requests' }]);
    }
  });
});
