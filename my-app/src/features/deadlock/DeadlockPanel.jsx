
import { useEffect, useState } from "react";
import {
  clearPlayerCache,
  refreshAvailableAt,
  lastFetchedAt
} from "./deadlock";

const countdown = (ms) => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export default function DeadlockPanel({
  steamId,
  onRefresh,
  children
}) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [lastChecked, setLastChecked] = useState(() =>
    lastFetchedAt(steamId)
  );

  const availableAt = refreshAvailableAt(steamId);
  const remaining = Math.max(0, availableAt - now);
  const coolingDown = remaining > 0;

  useEffect(() => {
    setNow(Date.now());
    setLastChecked(lastFetchedAt(steamId));
  }, [steamId]);

  useEffect(() => {
    if (!coolingDown) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [coolingDown]);

  const refresh = () => {
    if (!steamId) return;
    if (Date.now() < refreshAvailableAt(steamId)) return;

    clearPlayerCache(steamId);

    setNow(Date.now());

    const nextKey = refreshKey + 1;
    setRefreshKey(nextKey);

    if (onRefresh) {
      onRefresh(nextKey);
    }
  };

  return (
    <div className="deadlock-panel">
      <div className="deadlock-panel-toolbar">
        {lastChecked && (
          <span className="deadlock-panel-last-checked">
            Last checked{" "}
            {lastChecked.toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit"
            })}
          </span>
        )}

        <button
          type="button"
          className="deadlock-panel-refresh"
          onClick={refresh}
          disabled={!steamId || coolingDown}
          title={
            !steamId
              ? "Link your Steam account first"
              : coolingDown
                ? "Stats can be refreshed once every 5 minutes"
                : "Load the latest stats"
          }
        >
          {coolingDown ? `Refresh in ${countdown(remaining)}` : "↻ Refresh"}
        </button>
      </div>

      {typeof children === "function"
        ? children(refreshKey)
        : children}
    </div>
  );
}
