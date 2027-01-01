# shikai-oauth-proxy

A Cloudflare Worker that swaps a GitHub OAuth `code` for an access token, so the
GitHub client secret never ships in the app. See `worker.ts`.

If GitHub times out or returns an unavailable or unreadable response, the Worker
returns HTTP 502 with `{"error":"github_unavailable"}`. Its deployment is separate
from the Android build and EAS updates.

## Deploy

Run these from the repo root:

```
npx wrangler secret put GITHUB_CLIENT_SECRET -c oauth-proxy/wrangler.toml
npx wrangler deploy -c oauth-proxy/wrangler.toml
```

Always pass `-c`. Without it, Wrangler reads the root `wrangler.jsonc`, even
from inside this folder, and deploys the web assets worker instead. A
`--dry-run` that lists the `GITHUB_CLIENT_ID` binding means you have the right
config.

`GITHUB_CLIENT_ID` is public and lives in `wrangler.toml`. The secret is set
separately and is never committed.

## Abuse protection

The Worker is a public POST endpoint. Anyone can call it to drive GitHub's token
endpoint, so it rate limits each client IP.

The live host is `shikai-oauth-proxy.atharvdange618.workers.dev`. Zone WAF
rate-limit rules need a custom domain on a Cloudflare zone, and this account
has none, so the limit lives on a Workers Rate Limiting binding in
`wrangler.toml`:

- Binding: `OAUTH_RATE_LIMITER`
- Key: `CF-Connecting-IP`
- Rate: `10` requests per `60` seconds, per Cloudflare location
- Over the limit: HTTP `429` with `{"error":"rate_limited"}`

Ten per minute is well above a real sign-in (one exchange per attempt) and low
enough to make scripted abuse pointless. The binding is approximate and
per-location; a burst can slip a few extra requests. Adjust `limit` in
`wrangler.toml` and redeploy if logs stay quiet.

A GET still returns 405 and does not count toward the limit.
