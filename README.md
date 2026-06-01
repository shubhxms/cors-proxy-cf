# cors-proxy

A lightweight CORS proxy running on Cloudflare Workers.

## Usage

```
GET https://<worker-url>/?url=<target-url>
```

Supports all HTTP methods. The `Origin` header is checked against an allowlist.

## Development

```bash
pnpm dev      # local dev server at localhost:8787
pnpm deploy   # deploy to Cloudflare
```

## Configuration

### Local development

1. Copy `.dev.vars.example` to `.dev.vars`
2. Set your allowed origins:

```
ALLOWED_ORIGINS=https://yourdomain.com,http://localhost:8787
```

### Production

Set `ALLOWED_ORIGINS` via the Cloudflare dashboard:

**Workers & Pages → your Worker → Settings → Variables and Secrets**

### Rate limiting

Configure via the Cloudflare dashboard (not in Worker code).

## Security

- **Origin allowlist** — only specified origins can use the proxy
- **Header filtering** — hop-by-hop and server-leak headers are stripped
- **Caching** — successful GET responses are cached for 5 minutes at the edge
- **No secrets in code** — all config via `.dev.vars` (local) or dashboard (production)
