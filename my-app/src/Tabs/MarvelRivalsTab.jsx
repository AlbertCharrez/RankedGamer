import { useState, useEffect } from "react";
import PlayerSearch from "../Components/PlayerSearch";

const API_BASE = "http://127.0.0.1:8000/api/rivals";

export default function MarvelRivalsTab({ isLoggedIn: isLoggedInProp, currentUser = null }) {
  // Sync with parent prop if provided; fall back to global window/localStorage auth if needed
  const [globalAuth, setGlobalAuth] = useState(() => {
    if (typeof isLoggedInProp === "boolean") return isLoggedInProp;
    if (typeof window !== "undefined" && typeof window.__RANKEDGAMER_LOGGED_IN__ === "boolean") {
      return window.__RANKEDGAMER_LOGGED_IN__;
    }
    try {
      return Boolean(localStorage.getItem("rankedgamer_token") || localStorage.getItem("rankedgamer_user"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof isLoggedInProp === "boolean") {
      setGlobalAuth(isLoggedInProp);
    }
  }, [isLoggedInProp]);

  // Listen for custom auth events or storage changes across tabs/components
  useEffect(() => {
    const syncAuthState = () => {
      if (typeof isLoggedInProp === "boolean") {
        setGlobalAuth(isLoggedInProp);
        return;
      }
      if (typeof window !== "undefined" && typeof window.__RANKEDGAMER_LOGGED_IN__ === "boolean") {
        setGlobalAuth(window.__RANKEDGAMER_LOGGED_IN__);
        return;
      }
      try {
        const hasSession = Boolean(
          localStorage.getItem("rankedgamer_token") || localStorage.getItem("rankedgamer_user")
        );
        setGlobalAuth(hasSession);
      } catch {
        setGlobalAuth(false);
      }
    };

    window.addEventListener("storage", syncAuthState);
    window.addEventListener("rankedgamer:auth-change", syncAuthState);
    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("rankedgamer:auth-change", syncAuthState);
    };
  }, [isLoggedInProp]);

  const isLoggedIn = typeof isLoggedInProp === "boolean" ? isLoggedInProp : globalAuth;

  // Platform account linking state
  const [linkedAccount, setLinkedAccount] = useState(null);
  const [platformInput, setPlatformInput] = useState("steam");
  const [tagInput, setTagInput] = useState("");
  const [isLinking, setIsLinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Global search state
  const [searchedPlayer, setSearchedPlayer] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Live Leaderboard State
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true);

  // Friends & Comparison State
  const [friendsList, setFriendsList] = useState([]);
  const [compareFriend, setCompareFriend] = useState(null);
  const [friendSearchInput, setFriendSearchInput] = useState("");
  const [isAddingFriend, setIsAddingFriend] = useState(false);
  const [friendError, setFriendError] = useState("");

  // Automatically clear personal Rivals session state when RankedGamer logs out
  useEffect(() => {
    if (!isLoggedIn) {
      setLinkedAccount(null);
      setCompareFriend(null);
      setErrorMessage("");
      setFriendError("");
    }
  }, [isLoggedIn]);

  // Fetch genuine leaderboard data on mount
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setIsLoadingLeaderboard(true);
      try {
        const response = await fetch(`${API_BASE}/leaderboard`);
        if (!response.ok) throw new Error("Failed to load live leaderboard.");
        const data = await response.json();
        setLeaderboardData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
        setLeaderboardData([]);
      } finally {
        setIsLoadingLeaderboard(false);
      }
    };

    fetchLeaderboard();
  }, []);

  // Live Player Search
  const handlePlayerSearch = async (searchQuery) => {
    if (!searchQuery?.trim()) return;
    setIsSearching(true);
    setSearchError("");
    setSearchedPlayer(null);

    try {
      const response = await fetch(`${API_BASE}/player/${encodeURIComponent(searchQuery.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Player not found or in-game career profile is private.");
      }

      setSearchedPlayer(data);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setIsSearching(false);
    }
  };

  // Live Account Linking
  const handleLinkConsole = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setErrorMessage("Please log into RankedGamer first.");
      return;
    }
    if (!tagInput.trim()) return;

    setIsLinking(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${API_BASE}/link-account`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platformInput.toLowerCase(),
          identifier: tagInput.trim(),
          rankedGamerUser: currentUser?.username || currentUser?.name || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Account not found. Ensure your Marvel Rivals career profile is set to Public.");
      }

      setLinkedAccount(data);
      setTagInput("");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLinking(false);
    }
  };

  // Live Friend Lookup & Roster Addition
  const handleAddFriend = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    const query = friendSearchInput.trim();
    if (!query) return;

    if (friendsList.some((f) => f.username.toLowerCase() === query.toLowerCase())) {
      setFriendError("Player is already in your comparison roster.");
      return;
    }

    setIsAddingFriend(true);
    setFriendError("");

    try {
      const response = await fetch(`${API_BASE}/player/${encodeURIComponent(query)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not find public player stats for that username/UID.");
      }

      setFriendsList((prev) => [...prev, data]);
      setFriendSearchInput("");
    } catch (err) {
      setFriendError(err.message);
    } finally {
      setIsAddingFriend(false);
    }
  };

  const rankedGamerName =
    typeof currentUser === "string"
      ? currentUser
      : currentUser?.username || currentUser?.name || currentUser?.email || "RankedGamer User";

  return (
    <div style={{
      backgroundColor: 'var(--bg)',
      minHeight: '100vh',
      color: 'var(--text)',
      padding: '32px 24px',
      fontFamily: 'var(--sans)',
      boxSizing: 'border-box',
      maxWidth: '1280px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>

      {/* Top Telemetry Header Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--code-bg)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '16px 28px',
        boxShadow: 'var(--shadow)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            background: 'var(--accent-bg)',
            color: 'var(--accent)',
            border: '1px solid var(--accent-border)',
            fontWeight: '900',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '11px',
            letterSpacing: '1.5px'
          }}>
            RANKEDGAMER
          </div>
          <span style={{ fontSize: '13px', fontWeight: '800', letterSpacing: '0.5px', color: 'var(--text)' }}>
            // <span style={{ color: 'var(--text-h)' }}>MARVEL RIVALS LIVE TELEMETRY</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text)' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isLoggedIn ? '#34d399' : '#f59e0b',
            boxShadow: isLoggedIn ? '0 0 8px #34d399' : '0 0 8px #f59e0b'
          }}></span>
          <span>
            {isLoggedIn ? `Rivals Session Active (${rankedGamerName})` : 'Signed Out (Guest)'}
          </span>
        </div>
      </div>

      {/* Hero Header & Player Search Banner */}
      <div style={{
        background: 'var(--code-bg)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '36px',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div style={{ maxWidth: '640px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: '900', color: 'var(--text-h)', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
            Marvel Rivals Live Stats, Leaderboards & Comparisons
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text)', margin: 0, lineHeight: '1.5' }}>
            Search any public Marvel Rivals username or UID to pull authentic match history, hero mastery, and competitive rank scores.
          </p>
        </div>

        <div style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '10px' }}>
          <PlayerSearch onSearch={handlePlayerSearch} />
        </div>

        {isSearching && (
          <div style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: '700' }}>
            Querying Marvel Rivals servers...
          </div>
        )}

        {searchError && (
          <div style={{ color: '#f87171', fontSize: '13px', fontWeight: '700', background: 'rgba(239, 68, 68, 0.1)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {searchError}
          </div>
        )}

        {/* Live Searched Player Card */}
        {searchedPlayer && (
          <div style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--accent-border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: '900', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Verified API Profile • Level {searchedPlayer.level}
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-h)', margin: '4px 0 0 0' }}>
                  {searchedPlayer.username}
                </h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-h)' }}>
                  {searchedPlayer.rank} ({searchedPlayer.rankScore} RS)
                </div>
                <div style={{ fontSize: '12px', color: '#34d399', fontWeight: '700' }}>
                  Win Rate: {searchedPlayer.winRate} ({searchedPlayer.wins}W - {searchedPlayer.losses}L) • KDA: {searchedPlayer.kda}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* GLOBAL LEADERBOARD SECTION */}
      <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-h)', margin: 0 }}>Global Server Leaderboards</h3>
            <p style={{ fontSize: '12px', color: 'var(--text)', margin: '4px 0 0 0' }}>Live top competitive players pulled directly from Marvel Rivals API.</p>
          </div>
          <span style={{ fontSize: '11px', color: '#34d399', fontWeight: '800', background: 'rgba(52, 211, 153, 0.1)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
            Live Feed
          </span>
        </div>

        {isLoadingLeaderboard ? (
          <div style={{ padding: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text)' }}>
            Loading live leaderboard standings...
          </div>
        ) : leaderboardData.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', fontSize: '13px', color: '#f87171' }}>
            Unable to load live leaderboard. Ensure your FastAPI backend is running on port 8000 with a valid API key.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text)', fontSize: '11px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px' }}>Rank</th>
                  <th style={{ padding: '10px' }}>Player Tag</th>
                  <th style={{ padding: '10px' }}>Signature Hero</th>
                  <th style={{ padding: '10px' }}>Win Rate</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Rank Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboardData.map((player) => (
                  <tr key={player.rank} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px', fontWeight: '900', color: player.rank === 1 ? '#fde047' : player.rank === 2 ? '#94a3b8' : player.rank === 3 ? '#b45309' : 'var(--text-h)' }}>
                      #{player.rank}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{player.username}</td>
                    <td style={{ padding: '12px', color: 'var(--accent)' }}>{player.hero}</td>
                    <td style={{ padding: '12px', color: '#34d399', fontWeight: 'bold' }}>{player.winRate}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: '900', color: 'var(--text-h)' }}>{player.rankScore} RS</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PERSONAL RIVALS TELEMETRY (SHOWN AUTOMATICALLY WHEN LOGGED INTO RANKEDGAMER) */}
      {isLoggedIn && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* AUTO-SYNCED RANKEDGAMER -> RIVALS SESSION BANNER */}
          <div style={{
            background: 'var(--code-bg)',
            border: '1px solid var(--accent-border)',
            borderRadius: '16px',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ fontSize: '13px', color: 'var(--text)' }}>
              Signed into RankedGamer as <strong style={{ color: 'var(--text-h)' }}>{rankedGamerName}</strong> — Rivals telemetry session is automatically active.
            </div>
            <span style={{
              fontSize: '11px',
              fontWeight: '800',
              color: '#34d399',
              background: 'rgba(52, 211, 153, 0.1)',
              padding: '4px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(52, 211, 153, 0.3)'
            }}>
              SSO Session Synced
            </span>
          </div>

          {/* PLATFORM ACCOUNT LINKING WIDGET */}
          {!linkedAccount ? (
            <div style={{
              background: 'var(--code-bg)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '36px',
              textAlign: 'center',
              boxShadow: 'var(--shadow)'
            }}>
              <h2 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-h)', margin: '0 0 8px 0' }}>Link Your Marvel Rivals Profile</h2>
              <p style={{ fontSize: '13px', color: 'var(--text)', maxWidth: '480px', margin: '0 auto 24px auto' }}>
                Your RankedGamer login is active. Enter your in-game username or UID below to attach your Rivals profile.
              </p>

              <form onSubmit={handleLinkConsole} style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px', margin: '0 auto' }}>
                <select
                  value={platformInput}
                  onChange={(e) => setPlatformInput(e.target.value)}
                  style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-h)', padding: '12px', borderRadius: '10px', fontSize: '13px', outline: 'none' }}
                >
                  <option value="steam">Steam / PC</option>
                  <option value="psn">PlayStation Network (PSN)</option>
                  <option value="xbox">Xbox Network</option>
                </select>

                <input
                  type="text"
                  placeholder="Enter In-Game Username or UID"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  required
                  style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-h)', padding: '12px', borderRadius: '10px', fontSize: '13px', outline: 'none' }}
                />

                {errorMessage && (
                  <div style={{ color: '#f87171', fontSize: '12px', fontWeight: '700', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '8px' }}>
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLinking}
                  style={{ background: 'var(--accent)', color: '#ffffff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '900', fontSize: '13px', cursor: 'pointer' }}
                >
                  {isLinking ? 'Fetching Live Profile Data...' : 'Link & Sync Authentic Stats'}
                </button>
              </form>
            </div>
          ) : (
            /* LINKED PROFILE STATS VIEW */
            <div style={{
              background: 'var(--code-bg)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '20px',
              boxShadow: 'var(--shadow)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  width: '76px',
                  height: '76px',
                  borderRadius: '16px',
                  backgroundColor: 'var(--bg)',
                  border: '2px solid var(--accent-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                  fontWeight: '900',
                  color: 'var(--accent)'
                }}>
                  {linkedAccount.username.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-h)', margin: 0 }}>{linkedAccount.username}</h3>
                    <span style={{ backgroundColor: 'rgba(52, 211, 153, 0.1)', color: '#34d399', border: '1px solid rgba(52, 211, 153, 0.3)', fontSize: '9px', fontWeight: '900', padding: '2px 8px', borderRadius: '12px', textTransform: 'uppercase' }}>
                      Verified API Sync
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text)', margin: '6px 0 0 0', display: 'flex', gap: '8px' }}>
                    <span>Platform: <strong style={{ color: 'var(--text-h)' }}>{linkedAccount.platform}</strong></span> •
                    <span>Level: <strong style={{ color: 'var(--accent)' }}>{linkedAccount.level}</strong></span>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{
                  backgroundColor: 'var(--bg)',
                  border: '1px solid var(--border)',
                  padding: '14px 22px',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px'
                }}>
                  <div style={{ fontSize: '28px' }}>🏆</div>
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase' }}>Official Rank</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: 'var(--text-h)', marginTop: '2px' }}>
                      {linkedAccount.rank} <span style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700' }}>({linkedAccount.rankScore} RS)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setLinkedAccount(null)}
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '10px 16px', borderRadius: '10px', fontSize: '11px', fontWeight: '800', cursor: 'pointer' }}
                >
                  Unlink Rivals Profile
                </button>
              </div>
            </div>
          )}

          {/* MOST USED CHARACTERS / HERO MASTERY WIDGET */}
          {linkedAccount && (
            <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: 'var(--shadow)' }}>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-h)', margin: 0 }}>Most Used Characters & Mastery</h3>
                <p style={{ fontSize: '12px', color: 'var(--text)', margin: '4px 0 0 0' }}>Your highest-played heroes ranked by live match duration.</p>
              </div>

              {linkedAccount.topHeroes && linkedAccount.topHeroes.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {linkedAccount.topHeroes.map((hero, idx) => (
                    <div key={idx} style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-h)' }}>{hero.name}</span>
                        <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--accent)', backgroundColor: 'var(--accent-bg)', padding: '2px 8px', borderRadius: '6px', border: '1px solid var(--accent-border)' }}>
                          {hero.role}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text)' }}>
                        <span>Playtime: <strong style={{ color: 'var(--text-h)' }}>{hero.playtime}</strong></span>
                        <span>Win Rate: <strong style={{ color: '#34d399' }}>{hero.winRate}</strong></span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text)' }}>
                        <span>KDA Ratio: <strong style={{ color: 'var(--accent)' }}>{hero.kda}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--text)' }}>No character match history recorded for this season yet.</div>
              )}
            </div>
          )}

          {/* Metrics Grid Cards */}
          {linkedAccount && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase' }}>Win Rate Efficiency</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#34d399' }}>{linkedAccount.winRate}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700' }}>{linkedAccount.wins}W / {linkedAccount.losses}L</div>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase' }}>KDA Ratio Index</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--accent)' }}>{linkedAccount.kda}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700' }}>Per Match Avg</div>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase' }}>MVP Honors</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-h)' }}>{linkedAccount.mvpCount}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700' }}>Total Awards</div>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase' }}>Avg Hero Damage</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#fb923c' }}>{linkedAccount.avgDamage}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700' }}>Per Match</div>
                </div>
              </div>
            </div>
          )}

          {/* FRIENDS & LIVE STATS COMPARISON SECTION */}
          {linkedAccount && (
            <div style={{ backgroundColor: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-h)', margin: 0 }}>Rivals Friends & Live Comparison</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text)', margin: '4px 0 0 0' }}>Look up real player tags to add them to your roster and compare live stats.</p>
                </div>

                <form onSubmit={handleAddFriend} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Enter Friend's Exact Tag / UID..."
                    value={friendSearchInput}
                    onChange={(e) => setFriendSearchInput(e.target.value)}
                    style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-h)', padding: '10px 14px', borderRadius: '10px', fontSize: '12px', outline: 'none' }}
                  />
                  <button type="submit" disabled={isAddingFriend} style={{ backgroundColor: 'var(--accent)', color: '#ffffff', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: '900', fontSize: '12px', cursor: 'pointer' }}>
                    {isAddingFriend ? 'Searching...' : 'Add Friend'}
                  </button>
                </form>
              </div>

              {friendError && (
                <div style={{ color: '#f87171', fontSize: '12px', fontWeight: '700' }}>
                  {friendError}
                </div>
              )}

              {/* Friends Cards Grid */}
              {friendsList.length === 0 ? (
                <div style={{ fontSize: '13px', color: 'var(--text)', padding: '16px', backgroundColor: 'var(--bg)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                  No friends added yet. Search a public Marvel Rivals player tag above to compare stats!
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {friendsList.map((friend, idx) => (
                    <div key={idx} style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-h)' }}>{friend.username}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '700', marginTop: '2px' }}>{friend.rank} ({friend.rankScore} RS)</div>
                        <div style={{ fontSize: '11px', color: 'var(--text)', marginTop: '4px' }}>Win Rate: {friend.winRate} • KDA: {friend.kda}</div>
                      </div>
                      <button
                        onClick={() => setCompareFriend(friend)}
                        style={{ backgroundColor: compareFriend?.username === friend.username ? '#34d399' : 'var(--code-bg)', color: compareFriend?.username === friend.username ? '#070b14' : 'var(--accent)', border: '1px solid var(--border)', padding: '8px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: '900', cursor: 'pointer' }}
                      >
                        {compareFriend?.username === friend.username ? 'Comparing' : 'Compare'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Head-to-Head Comparison Table */}
              {compareFriend && (
                <div style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--accent-border)', borderRadius: '16px', padding: '24px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: '900', color: 'var(--accent)', margin: 0 }}>
                      Head-to-Head: <span style={{ color: 'var(--text-h)' }}>{linkedAccount.username}</span> vs <span style={{ color: 'var(--text)' }}>{compareFriend.username}</span>
                    </h4>
                    <button onClick={() => setCompareFriend(null)} style={{ background: 'transparent', color: 'var(--text)', border: 'none', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Close Comparison
                    </button>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text)', fontSize: '11px', textTransform: 'uppercase' }}>
                          <th style={{ padding: '10px' }}>Metric</th>
                          <th style={{ padding: '10px', color: 'var(--accent)' }}>{linkedAccount.username} (You)</th>
                          <th style={{ padding: '10px', color: 'var(--text-h)' }}>{compareFriend.username}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text)' }}>Rank / RS</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{linkedAccount.rank} ({linkedAccount.rankScore})</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{compareFriend.rank} ({compareFriend.rankScore})</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text)' }}>Win Rate</td>
                          <td style={{ padding: '12px', color: '#34d399', fontWeight: 'bold' }}>{linkedAccount.winRate}</td>
                          <td style={{ padding: '12px', color: '#34d399', fontWeight: 'bold' }}>{compareFriend.winRate}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text)' }}>KDA Ratio</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{linkedAccount.kda}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{compareFriend.kda}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text)' }}>MVP Awards</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{linkedAccount.mvpCount}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{compareFriend.mvpCount}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text)' }}>Avg Damage</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{linkedAccount.avgDamage}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--text-h)' }}>{compareFriend.avgDamage}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}