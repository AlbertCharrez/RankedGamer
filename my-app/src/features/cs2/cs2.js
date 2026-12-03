// CS2 profile stats from the FACEIT Data API, looked up by the player's linked Steam ID.
// Uses the same VITE_FACEIT_API_KEY as the CS2 Competitive / Casual / Friends pages.
// Only players whose Steam account is linked to FACEIT have stats here.
import { readStore, writeStore, FIVE_MIN, toDate } from "../games/statsCache";

const FACEIT = "https://open.faceit.com/data/v4";

export const cs2CacheKey = (steamId) => `cs2-${steamId}`;

const num = (v) => {
  const n = parseFloat(String(v ?? "").replace("%", ""));
  return Number.isFinite(n) ? n : null;
};

async function faceit(path) {
  const res = await fetch(FACEIT + path, {
    headers: { Authorization: `Bearer ${import.meta.env.VITE_FACEIT_API_KEY}` },
  });
  if (res.status === 404) return null;
  if (res.status === 401 || res.status === 403) throw new Error("The FACEIT API key is missing or invalid.");
  if (res.status === 429) throw new Error("FACEIT is busy right now. Try again in a minute.");
  if (!res.ok) throw new Error(`Couldn't load FACEIT stats (error ${res.status}).`);
  return res.json();
}

function normalize(player, stats, history) {
  const cs2 = player.games?.cs2 ?? {};
  const life = stats?.lifetime ?? {};

  const items = history?.items ?? [];
  if (import.meta.env.DEV && items[0]) console.debug("FACEIT match stat fields:", Object.keys(items[0].stats ?? {}));

  const matches = items.map(({ stats: s = {} }) => ({
    id: s["Match Id"] ?? s["Match ID"],
    map: s["Map"] ?? "Unknown map",
    won: String(s["Result"]) === "1",
    kills: num(s["Kills"]) ?? 0,
    deaths: num(s["Deaths"]) ?? 0,
    assists: num(s["Assists"]) ?? 0,
    score: s["Score"] ?? null,
    date: toDate(s["Match Finished At"] ?? s["Created At"]),
  }));

  const total = num(life["Matches"]);
  const wins = num(life["Wins"]);

  return {
    nickname: player.nickname ?? null,
    url: player.faceit_url ? player.faceit_url.replace("{lang}", "en") : null,
    level: num(cs2.skill_level),
    elo: num(cs2.faceit_elo),
    lifetime: {
      matches: total,
      wins,
      losses: total != null && wins != null ? total - wins : null,
      winRate: num(life["Win Rate %"]),
      kd: num(life["Average K/D Ratio"]),
      hs: num(life["Average Headshots %"]),
      recent: (life["Recent Results"] ?? []).map((r) => String(r) === "1"),
    },
    matches,
  };
}

// returns the player's stats, or null if the Steam account has no FACEIT account
export async function fetchCs2(steamId) {
  const key = cs2CacheKey(steamId);
  const saved = readStore(key, FIVE_MIN);
  if (saved) return saved.value;

  if (!import.meta.env.VITE_FACEIT_API_KEY) {
    throw new Error("CS2 stats aren't set up yet (VITE_FACEIT_API_KEY is missing).");
  }

  // FACEIT stores the Steam ID under the game it was first linked to,
  // so older accounts may only be findable under "csgo"
  const player =
    (await faceit(`/players?game=cs2&game_player_id=${steamId}`)) ??
    (await faceit(`/players?game=csgo&game_player_id=${steamId}`));

  if (import.meta.env.DEV) console.debug("FACEIT lookup for", steamId, "->", player?.nickname ?? "not found");

  // not found: don't save it, so a newly linked account shows up on the next load
  if (!player?.player_id) return null;

  const [stats, history] = await Promise.all([
    faceit(`/players/${player.player_id}/stats/cs2`).catch(() => null), // no CS2 matches yet -> just level/ELO
    faceit(`/players/${player.player_id}/games/cs2/stats?limit=20`).catch(() => null), // match list is optional
  ]);
  const data = normalize(player, stats, history);

  writeStore(key, data);
  return data;
}
