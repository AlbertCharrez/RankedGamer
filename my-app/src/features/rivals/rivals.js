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

// ---------- sample data ----------
// Shown (clearly labeled) while the Rivals API is unavailable, so the layout can be seen and tested.
// Same shape normalizeRivals() returns. Not real stats for anyone.
const daysAgo = (d) => new Date(Date.now() - d * 86400000);

const SAMPLE_RIVALS = {
  name: "Sample Player",
  level: "42",
  rank: "Gold II",
  rankImage: null,
  modes: {
    ranked: { matches: 48, wins: 26, losses: 22, winRate: 54, kills: "14.2", deaths: "8.1", assists: "6.4" },
    unranked: { matches: 31, wins: 17, losses: 14, winRate: 55, kills: "16.0", deaths: "7.3", assists: "5.1" },
  },
  heroes: {
    ranked: [
      { name: "Psylocke", thumb: null, matches: 18, winRate: 61, kda: "2.84" },
      { name: "Luna Snow", thumb: null, matches: 12, winRate: 50, kda: "3.10" },
      { name: "Magneto", thumb: null, matches: 9, winRate: 44, kda: "1.92" },
      { name: "Star-Lord", thumb: null, matches: 6, winRate: 67, kda: "2.45" },
      { name: "Rocket Raccoon", thumb: null, matches: 3, winRate: 33, kda: "4.20" },
    ],
    unranked: [
      { name: "Spider-Man", thumb: null, matches: 14, winRate: 57, kda: "2.30" },
      { name: "Psylocke", thumb: null, matches: 10, winRate: 60, kda: "2.71" },
      { name: "Hulk", thumb: null, matches: 7, winRate: 43, kda: "1.65" },
    ],
  },
  matches: [
    { id: "s1", hero: "Psylocke", heroThumb: null, won: true, kills: 21, deaths: 7, assists: 4, duration: "14m 12s", date: daysAgo(0) },
    { id: "s2", hero: "Luna Snow", heroThumb: null, won: false, kills: 9, deaths: 6, assists: 18, duration: "17m 40s", date: daysAgo(1) },
    { id: "s3", hero: "Psylocke", heroThumb: null, won: true, kills: 17, deaths: 9, assists: 5, duration: "12m 05s", date: daysAgo(1) },
    { id: "s4", hero: "Magneto", heroThumb: null, won: false, kills: 8, deaths: 10, assists: 7, duration: "19m 22s", date: daysAgo(2) },
    { id: "s5", hero: "Star-Lord", heroThumb: null, won: true, kills: 23, deaths: 5, assists: 3, duration: "11m 48s", date: daysAgo(3) },
  ],
};

const sample = (reason) => ({ ...SAMPLE_RIVALS, sample: true, reason });

// returns the player's stats, null if the UID wasn't found,
// or labeled sample data (sample: true) if the Rivals API can't be reached right now
export async function fetchRivals(uid) {
  const key = rivalsCacheKey(uid);
  const saved = readStore(key, FIVE_MIN);
  if (saved) return saved.value;

  let res;
  try {
    res = await fetch(`/api/rivals/player/${uid}`);
  } catch {
    return sample("Couldn't reach the stats server.");
  }

  if (res.status === 404) {
    writeStore(key, null);
    return null;
  }

  // anything else that isn't real data -> sample data (never saved, so real data shows as soon as it's back)
  if (res.status === 503) return sample("Marvel Rivals stats aren't set up on the server yet.");
  if (res.status === 429) return sample("Marvel Rivals stats are busy right now.");
  if (!res.ok) return sample(`The Marvel Rivals stats service is unavailable (error ${res.status}).`);
  if (!res.headers.get("content-type")?.includes("application/json")) {
    return sample("This version of the site doesn't have the stats server yet.");
  }

  const raw = await res.json();
  if (import.meta.env.DEV) console.debug("Marvel Rivals response:", raw);

  const data = normalizeRivals(raw);
  writeStore(key, data);
  return data;
}
