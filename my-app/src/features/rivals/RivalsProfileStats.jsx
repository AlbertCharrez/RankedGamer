import { useEffect, useState } from "react";
import { fetchRivals } from "./rivals";
import { formatDate } from "../games/statsCache";

const MODES = [
  { id: "ranked", label: "Competitive" },
  { id: "unranked", label: "Quick Play" },
];

export default function RivalsProfileStats({ uid, recentCount = 5, refreshKey = 0, onLoaded }) {
  const [state, setState] = useState({ status: "loading" });
  const [mode, setMode] = useState("ranked");

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    fetchRivals(uid)
      .then((data) => {
        if (cancelled) return;
        setState(data ? { status: "ready", data } : { status: "none" });
        onLoaded?.();
      })
      .catch((err) => !cancelled && setState({ status: "error", message: err.message }));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, refreshKey]);

  if (state.status === "loading") return <div className="stats-card muted">Loading Marvel Rivals stats...</div>;
  if (state.status === "error") return <div className="stats-card form-error">{state.message}</div>;
  if (state.status === "none") {
    return <div className="stats-card muted">No Marvel Rivals player was found for UID {uid}.</div>;
  }

  const { name, level, rank, rankImage, modes, heroes, matches, sample, reason } = state.data;
  const s = modes[mode];
  const topHeroes = heroes[mode].slice(0, 5);
  const recent = matches.slice(0, recentCount);

  return (
    <div className={sample ? "stats-card sample-data" : "stats-card"}>
      {sample && (
        <div className="sample-banner">
          <strong>Sample data — not real stats.</strong> {reason} Real stats for UID {uid} will appear here
          automatically once the Marvel Rivals stats service is back.
        </div>
      )}

      <div className="rivals-header">
        {rankImage && <img className="rivals-rank-icon" src={rankImage} alt="" />}
        <div>
          <strong>{name ?? `UID ${uid}`}</strong>
          <p className="muted">
            {rank ?? "Unranked"}
            {level != null && ` · Level ${level}`}
          </p>
        </div>
      </div>

      <div className="mode-filter" role="tablist">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            className={mode === m.id ? "mode-btn active" : "mode-btn"}
            onClick={() => setMode(m.id)}
          >
            {m.label} <span className="mode-count">{modes[m.id].matches}</span>
          </button>
        ))}
      </div>

      {s.matches === 0 ? (
        <p className="muted" style={{ marginBottom: 16 }}>
          No {MODES.find((m) => m.id === mode).label} matches yet.
        </p>
      ) : (
        <div className="stats-grid">
          <div className="stat">
            <span className="stat-value">
              {s.wins}–{s.losses}
            </span>
            <span className="stat-label">Win / Loss</span>
          </div>
          <div className="stat">
            <span className="stat-value">{s.winRate}%</span>
            <span className="stat-label">Win rate</span>
          </div>
          <div className="stat">
            <span className="stat-value">
              {s.kills} / {s.deaths} / {s.assists}
            </span>
            <span className="stat-label">Avg K / D / A</span>
          </div>
          {topHeroes[0] && (
            <div className="stat">
              <span className="stat-value">{topHeroes[0].name}</span>
              <span className="stat-label">Most played ({topHeroes[0].matches})</span>
            </div>
          )}
        </div>
      )}

      {topHeroes.length > 0 && (
        <>
          <p className="stats-caption">Top heroes</p>
          <ul className="match-list" style={{ marginBottom: 20 }}>
            {topHeroes.map((h) => (
              <li key={h.name} className="match-row hero-row">
                <span />
                <span className="match-hero">
                  {h.thumb && <img className="match-hero-icon" src={h.thumb} alt="" />}
                  {h.name}
                </span>
                <span>{h.matches} matches</span>
                <span className="muted">{h.winRate}% WR</span>
                <span className="muted">{h.kda} KDA</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="stats-caption">Recent matches</p>
      {recent.length === 0 ? (
        <p className="muted">No recent matches.</p>
      ) : (
        <ul className="match-list">
          {recent.map((m, i) => (
            <li key={m.id ?? i} className={m.won ? "match-row win" : "match-row loss"}>
              <span className="match-result">{m.won ? "W" : "L"}</span>
              <span className="match-hero">
                {m.heroThumb && <img className="match-hero-icon" src={m.heroThumb} alt="" />}
                {m.hero}
              </span>
              <span>
                {m.kills} / {m.deaths} / {m.assists}
              </span>
              <span className="muted">{m.duration}</span>
              <span className="muted">{formatDate(m.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
