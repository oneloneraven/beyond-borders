# Privacy

The app runs in the browser: the images people choose are processed on their device and never uploaded. This document covers what the project's own server code may record.

## Operational telemetry

What the project's own code may write to logs and metrics. They exist to run
the service and keep it secure, and the lawful basis is Legitimate interests,
backed by keeping them minimal. A product can tighten these rules, never
loosen them.

- **Allowed:** the request's ray id, method, route template (`/:id/edit`,
  never the raw path), status, duration, release version and environment;
  the country, and nothing finer; for an error, its error class and stack.
- **Never logged:** request or response bodies; credentials, tokens and
  cookies, including `Authorization` and `Cookie` headers; email addresses
  and names; IP addresses; raw paths and query strings; user ids or any
  other identifier for a person; error messages, unless the message is a
  fixed string the code wrote; and anything the product treats as sensitive.
- **The host's request logs:** the hosting platform keeps its own record of
  each request, including the full URL, within the same short window. That
  is part of hosting the service rather than something the code writes, so
  the rules above don't cover it; it is why a URL never carries a secret.
- **Retention:** per-request logs stay within the platform's own short
  window. Anything kept longer is aggregate only: counts and rates, never a
  row per request or per person.
- **Enforced in code:** logs go through the logging module's allowlist, which
  drops any field not on it, and a test fails if a sensitive key reaches the
  log. To find one person's error, give them the error's reference id rather
  than logging who they are.
