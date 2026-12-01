import * as v from 'valibot';

export const Stripe = v.object({
  color: v.pipe(v.string(), v.regex(/^#([0-9a-fA-F]{3}){1,2}$/)),
  weight: v.pipe(v.number(), v.gtValue(0)),
  label: v.optional(v.string()),
});

export const FlagSpec = v.object({
  id: v.string(),
  name: v.optional(v.string()), // Full official name
  displayName: v.string(),
  svgFilename: v.nullish(v.string()),
  png_full: v.nullable(v.string()), // PNG for rendering
  png_preview: v.nullish(v.string()),
  aspectRatio: v.nullish(v.number()), // width:height ratio (e.g., 2.0 for 2:1, 1.5 for 3:2)
  source_page: v.nullish(v.string()),
  media_url: v.nullish(v.string()),
  description: v.nullish(v.string()),
  category: v.nullish(v.string()), // Changed from enum to string for flexibility
  categoryDisplayName: v.nullish(v.string()), // Original display name from source of truth
  categoryDisplayOrder: v.nullish(v.number()), // Order for displaying categories in UI
  reason: v.nullish(v.string()), // Why this flag is included
  references: v.nullish(
    v.array(
      v.object({
        url: v.pipe(v.string(), v.url()),
        text: v.string(),
      }),
    ),
  ),
  colors: v.nullish(v.array(v.string())),
  size: v.nullish(v.number()),
  stripe_order: v.optional(v.any()),
  horizontalInvariant: v.optional(v.boolean()), // True if flag is invariant under horizontal translation (e.g. horizontal stripes only)
  modes: v.optional(
    v.object({
      ring: v.optional(
        v.object({
          colors: v.optional(v.array(v.string())),
        }),
      ),
      segment: v.optional(
        v.object({
          // Future segment mode config
        }),
      ),
      cutout: v.optional(
        v.object({
          offsetEnabled: v.boolean(),
          defaultOffset: v.pipe(v.number(), v.minValue(-50), v.maxValue(50)),
          defaultBorderThickness: v.optional(v.pipe(v.number(), v.minValue(5), v.maxValue(15))),
        }),
      ),
    }),
  ),
});

export type FlagSpec = v.InferOutput<typeof FlagSpec>;
