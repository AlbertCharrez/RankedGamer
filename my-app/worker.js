// Cloudflare Worker: serves the built site, plus one API route for Marvel Rivals stats.
//
//   GET /api/rivals/player/<uid>  ->  RIVALS_PLAYER_URL with {uid} filled in
//
// Settings (Cloudflare dashboard -> Workers & Pages -> rankedgamer -> Settings -> Variables and Secrets,
// or wrangler.jsonc "vars"):
//   RIVALS_PLAYER_URL  e.g. "https://example.com/api/player/{uid}"   (required, plain variable)
//   RIVALS_API_KEY     sent as the x-api-key header                  (optional, use a Secret)

const CACHE_SECONDS = 300; // 5 minutes, matches the site's refresh cooldown

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extra },
  });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);

      const rivals = url.pathname.match(/^\/api\/rivals\/player\/(\d{5,15})$/);
      if (rivals) return rivalsPlayer(rivals[1], url, env, ctx);

      return json({ error: "not_found" }, 404);
    }

    return env.ASSETS.fetch(request); // serve the built site
  },
};

async function rivalsPlayer(uid, url, env, ctx) {
  if (!env.RIVALS_PLAYER_URL) return json({ error: "rivals_not_configured" }, 503);

  // serve from Cloudflare's cache when we can
  const cache = caches.default;
  const cacheKey = new Request(url.origin + url.pathname);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const headers = { Accept: "application/json", "User-Agent": "RankedGamer/1.0 (+https://rankedgamer.com)" };
  if (env.RIVALS_API_KEY) headers["x-api-key"] = env.RIVALS_API_KEY;

  let upstream;
  try {
    upstream = await fetch(env.RIVALS_PLAYER_URL.replace("{uid}", uid), { headers });
  } catch {
    return json({ error: "rivals_unreachable" }, 502);
  }

  if (upstream.status === 404) return json({ error: "player_not_found" }, 404);
  if (upstream.status === 429) return json({ error: "rate_limited" }, 429);
  if (!upstream.ok) return json({ error: `rivals_upstream_${upstream.status}` }, 502);

  const response = new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
    },
  });
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
