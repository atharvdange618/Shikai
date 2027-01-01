interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Env {
  GITHUB_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  OAUTH_RATE_LIMITER: RateLimiter;
}

const EXPECTED_REDIRECT_URI = "shikai://";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const { success } = await env.OAUTH_RATE_LIMITER.limit({ key: ip });
    if (!success) {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { code, code_verifier, redirect_uri, client_id } = body as Record<string, unknown>;

    if (typeof code !== "string" || !code) {
      return Response.json({ error: "Missing or invalid code" }, { status: 400 });
    }
    if (typeof client_id !== "string" || client_id !== env.GITHUB_CLIENT_ID) {
      return Response.json({ error: "Invalid client_id" }, { status: 403 });
    }

    const params = new URLSearchParams();
    params.set("client_id", client_id);
    params.set("client_secret", env.GITHUB_CLIENT_SECRET);
    params.set("code", code);
    if (typeof redirect_uri === "string" && redirect_uri) {
      if (!redirect_uri.startsWith(EXPECTED_REDIRECT_URI)) {
        return Response.json({ error: "Invalid redirect_uri" }, { status: 403 });
      }
      params.set("redirect_uri", redirect_uri);
    }
    if (typeof code_verifier === "string" && code_verifier) {
      params.set("code_verifier", code_verifier);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    let data: unknown = null;
    try {
      const response = await fetch("https://github.com/login/oauth/access_token", {
        signal: controller.signal,
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });
      if (response.ok) data = await response.json();
    } catch {
    } finally {
      clearTimeout(timeoutId);
    }

    if (typeof data !== "object" || data === null) {
      return Response.json({ error: "github_unavailable" }, { status: 502 });
    }
    const { access_token, token_type, scope, error } = data as Record<string, unknown>;
    const safe: Record<string, unknown> = {};
    if (typeof access_token === "string") safe.access_token = access_token;
    if (typeof token_type === "string") safe.token_type = token_type;
    if (typeof scope === "string") safe.scope = scope;
    if (error) safe.error = error;
    return Response.json(safe);
  },
};
