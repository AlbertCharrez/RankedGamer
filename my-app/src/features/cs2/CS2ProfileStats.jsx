import { useEffect, useState } from "react";
import { fetchCs2 } from "./cs2";
import { formatDate } from "../games/statsCache";

const show = (v, suffix = "") => (v == null ? "—" : `${v}${suffix}`);

export default function CS2ProfileStats({ steamId, recentCount = 5, refreshKey = 0, onLoaded }) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    fetchCs2(steamId)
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
  }, [steamId, refreshKey]);

  if (state.status === "loading") return <div className="stats-card muted">Loading CS2 stats...</div>;
  if (state.status === "error") return <div className="stats-card form-error">{state.message}</div>;
  if (state.status === "none") {
    return (
      <div className="stats-card muted">
        FACEIT didn't find an account for Steam ID {steamId}. CS2 stats here come from FACEIT, so check that this
        is the same Steam account connected on your FACEIT profile.
      </div>
    );
  }

  const { nickname, url, level, elo, lifetime: life, matches } = state.data;
  const recent = matches.slice(0, recentCount);

  return (
    <div className="stats-card">
      <p className="stats-caption">
        FACEIT ·{" "}
        {url ? (
          <a className="link-btn" href={url} target="_blank" rel="noreferrer">
            {nickname} ↗
          </a>
        ) : (
          nickname
        )}
      </p>

      <div className="stats-grid">
        <div className="stat">
          <span className="stat-value">{level != null ? `Level ${level}` : "—"}</span>
          <span className="stat-label">{elo != null ? `${elo.toLocaleString()} ELO` : "FACEIT level"}</span>
        </div>
        <div className="stat">
          <span className="stat-value">
            {life.wins != null && life.losses != null ? `${life.wins}–${life.losses}` : show(life.matches)}
          </span>
          <span className="stat-label">Win / Loss ({show(life.matches)} matches)</span>
        </div>
        <div className="stat">
          <span className="stat-value">{show(life.winRate, "%")}</span>
          <span className="stat-label">Win rate</span>
        </div>
        <div className="stat">
          <span className="stat-value">{show(life.kd)}</span>
          <span className="stat-label">Avg K/D</span>
        </div>
        <div className="stat">
          <span className="stat-value">{show(life.hs, "%")}</span>
          <span className="stat-label">Headshot %</span>
        </div>
      </div>

      {life.recent.length > 0 && (
        <>
          <p className="stats-caption">Recent form</p>
          <div className="form-strip">
            {life.recent.map((won, i) => (
              <span key={i} className={won ? "form-chip win" : "form-chip loss"}>
                {won ? "W" : "L"}
              </span>
            ))}
          </div>
        </>
      )}

      <p className="stats-caption">Recent FACEIT matches</p>
      {recent.length === 0 ? (
        <p className="muted">No recent FACEIT matches.</p>
      ) : (
        <ul className="match-list">
          {recent.map((m, i) => (
            <li key={m.id ?? i} className={m.won ? "match-row win" : "match-row loss"}>
              <span className="match-result">{m.won ? "W" : "L"}</span>
              <span className="match-hero">{m.map}</span>
              <span>
                {m.kills} / {m.deaths} / {m.assists}
              </span>
              <span className="muted">{m.score ?? ""}</span>
              <span className="muted">{formatDate(m.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
