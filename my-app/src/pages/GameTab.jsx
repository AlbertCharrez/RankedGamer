import LinkedAccountBanner from "../features/profile/LinkedAccountBanner";
import DeadlockPanel from "../features/deadlock/DeadlockPanel";
import CS2homeTab from "../pages/CS2homeTab";

export default function GameTab({ game, person, isOwn, onClearViewed, onLinkAccounts }) {
  const showDeadlock = game.id === "deadlock" && person?.steamId;
  const showCs2 = game.id === "cs2" && person?.steamId;

  return (
    <div className="game-tab" style={{ "--accent": game.color }}>
      <LinkedAccountBanner
        game={game}
        person={person}
        isOwn={isOwn}
        onClear={onClearViewed}
        onLinkAccounts={onLinkAccounts}
      />
      <h1>{game.name}</h1>

      {showDeadlock ? (
        <DeadlockPanel steamId={person.steamId} recentCount={10} />
      ) : showCs2 ? (
        <CS2homeTab />
      ) : (
        <p className="muted">Stats for {game.name} are coming soon.</p>
      )}
    </div>
  );
}