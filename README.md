# cors-proxy

A lightweight CORS proxy running on Cloudflare Workers.

## Usage

```
GET https://<worker-url>/?url=<target-url>
```

Only GET requests are supported. The `Origin` header is checked against an allowlist.

## Development

```bash
pnpm dev      # local dev server at localhost:8787
pnpm deploy   # deploy to Cloudflare
```

## Configuration

- **Allowlist** — edit `allow_list` in `src/index.ts` to control which origins can use the proxy.
- **Rate limiting** — configure via the Cloudflare dashboard (not in Worker code).
