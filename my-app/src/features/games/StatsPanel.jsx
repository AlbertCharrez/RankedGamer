// Refresh toolbar for a game's profile stats, same look and 5-minute cooldown as DeadlockPanel.
// Children are a function that receives the refresh key, so the stats reload when it changes:
//   <StatsPanel cacheKey="cs2-765..." >{(refreshKey) => <CS2ProfileStats refreshKey={refreshKey} />}</StatsPanel>
import { useEffect, useState } from "react";
import { refreshAvailableAt, clearAndCooldown, lastSavedAt } from "./statsCache";

const countdown = (ms) => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export default function StatsPanel({ cacheKey, children }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [lastChecked, setLastChecked] = useState(() => lastSavedAt(cacheKey));

  const remaining = Math.max(0, refreshAvailableAt(cacheKey) - now);
  const coolingDown = remaining > 0;

  // a different player or game: read their saved times
  useEffect(() => {
    setNow(Date.now());
    setLastChecked(lastSavedAt(cacheKey));
  }, [cacheKey]);

  // tick once a second while the cooldown is running
  useEffect(() => {
    if (!coolingDown) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [coolingDown]);

  const refresh = () => {
    if (Date.now() < refreshAvailableAt(cacheKey)) return; // still cooling down
    clearAndCooldown(cacheKey);
    setNow(Date.now());
    setRefreshKey((k) => k + 1);
  };

  const onLoaded = () => setLastChecked(lastSavedAt(cacheKey));

  return (
    <div className="deadlock-panel">
      <div className="deadlock-panel-toolbar">
        {lastChecked && (
          <span className="deadlock-panel-last-checked">
            Last checked {lastChecked.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </span>
        )}
        <button
          type="button"
          className="deadlock-panel-refresh"
          onClick={refresh}
          disabled={coolingDown}
          title={coolingDown ? "Stats can be refreshed once every 5 minutes" : "Load the latest stats"}
        >
          {coolingDown ? `Refresh in ${countdown(remaining)}` : "↻ Refresh"}
        </button>
      </div>

      {children(refreshKey, onLoaded)}
    </div>
  );
}
