// Marvel Rivals profile stats, fetched through our Cloudflare Worker at /api/rivals/player/<uid>.
// The Worker forwards to the Rivals API set in RIVALS_PLAYER_URL (wrangler.jsonc), keeping any key secret.
//
// normalizeRivals() is the only place that knows the API's field names. It's written for the
// marvelrivalsapi.com response shape; if the API you use returns something different, only this
// function needs to change.
import { readStore, writeStore, FIVE_MIN, toDate } from "../games/statsCache";

export const rivalsCacheKey = (uid) => `rivals-${uid}`;

// some Rivals APIs return image paths like "/rivals/heroes/x.png"; they get this prefix
const ASSET_BASE = "https://marvelrivalsapi.com";
const img = (p) =>
  !p ? null : /^https?:\/\//.test(p) ? p : `${ASSET_BASE}${p.startsWith("/") ? "" : "/"}${p}`;

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function summarizeMode(s = {}) {
  const matches = num(s.total_matches) ?? 0;
  const wins = num(s.total_wins) ?? 0;
  const avg = (v) => (matches ? ((num(v) ?? 0) / matches).toFixed(1) : "0");
  return {
    matches,
    wins,
    losses: matches - wins,
    winRate: matches ? Math.round((wins / matches) * 100) : null,
    kills: avg(s.total_kills),
    deaths: avg(s.total_deaths),
    assists: avg(s.total_assists),
  };
}

function heroList(list = []) {
  return list
    .map((h) => {
      const matches = num(h.matches) ?? 0;
      const wins = num(h.wins) ?? 0;
      return {
        name: h.hero_name ?? "Unknown hero",
        thumb: img(h.hero_thumbnail),
        matches,
        winRate: matches ? Math.round((wins / matches) * 100) : null,
        kda: (((num(h.kills) ?? 0) + (num(h.assists) ?? 0)) / Math.max(1, num(h.deaths) ?? 0)).toFixed(2),
      };
    })
    .filter((h) => h.matches > 0)
    .sort((a, b) => b.matches - a.matches);
}

function normalizeRivals(raw) {
  if (!raw) return null;
  const p = raw.player ?? raw;
  const overall = raw.overall_stats ?? {};

  const matches = (raw.match_history ?? []).map((m) => {
    const mp = m.match_player ?? {};
    const isWin = typeof mp.is_win === "object" ? mp.is_win?.is_win : mp.is_win;
    return {
      id: m.match_uid,
      hero: mp.player_hero?.hero_name ?? "Unknown hero",
      heroThumb: img(mp.player_hero?.hero_thumbnail),
      won: Boolean(isWin),
      kills: num(mp.kills) ?? 0,
      deaths: num(mp.deaths) ?? 0,
      assists: num(mp.assists) ?? 0,
      duration: typeof m.match_play_duration === "string" ? m.match_play_duration : "",
      date: toDate(m.match_time_stamp),
    };
  });

  return {
    name: p.name ?? raw.name ?? null,
    level: p.level ?? null,
    rank: p.rank?.rank ?? null,
    rankImage: img(p.rank?.image),
    modes: { ranked: summarizeMode(overall.ranked), unranked: summarizeMode(overall.unranked) },
    heroes: { ranked: heroList(raw.heroes_ranked), unranked: heroList(raw.heroes_unranked) },
    matches,
  };
}

// returns the player's stats, or null if the UID wasn't found
export async function fetchRivals(uid) {
  const key = rivalsCacheKey(uid);
  const saved = readStore(key, FIVE_MIN);
  if (saved) return saved.value;

  const res = await fetch(`/api/rivals/player/${uid}`);
  if (res.status === 404) {
    writeStore(key, null);
    return null;
  }
  if (res.status === 503) throw new Error("Marvel Rivals stats aren't set up on the server yet.");
  if (res.status === 429) throw new Error("Marvel Rivals stats are busy right now. Try again in a minute.");
  if (!res.ok) throw new Error(`Couldn't load Marvel Rivals stats (error ${res.status}).`);

  // got the website instead of data: the site being used doesn't have the /api Worker route yet
  if (!res.headers.get("content-type")?.includes("application/json")) {
    throw new Error(
      "Marvel Rivals stats aren't available on this version of the site yet. The stats server only works once this branch is deployed."
    );
  }

  const raw = await res.json();
  if (import.meta.env.DEV) console.debug("Marvel Rivals response:", raw);

  const data = normalizeRivals(raw);
  writeStore(key, data);
  return data;
}
