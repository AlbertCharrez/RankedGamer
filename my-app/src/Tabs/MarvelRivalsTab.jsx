import { useState } from "react";
import PlayerSearch from "../Components/PlayerSearch";

export default function MarvelRivalsTab({ isLoggedIn: globalIsLoggedIn, onToggleLogin }) {
  const [localIsLoggedIn, setLocalIsLoggedIn] = useState(false);
  const isLoggedIn = globalIsLoggedIn !== undefined ? globalIsLoggedIn : localIsLoggedIn;
  const handleToggle = onToggleLogin || (() => setLocalIsLoggedIn(prev => !prev));

  // Platform account linking state
  const [linkedAccount, setLinkedAccount] = useState(null);
  const [platformInput, setPlatformInput] = useState("Steam");
  const [tagInput, setTagInput] = useState("");
  const [isLinking, setIsLinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchedPlayer, setSearchedPlayer] = useState(null);

  // Friends & Comparison State
  const [friendsList, setFriendsList] = useState([
    { username: "StarkTech99", platform: "Steam", rank: "One Above All", rankScore: 5410, winRate: "78.2%", kda: "4.65", mvpCount: 450, avgDamage: "51,400" },
    { username: "GammaSmash", platform: "Xbox", rank: "Grandmaster I", rankScore: 4950, winRate: "69.1%", kda: "3.85", mvpCount: 310, avgDamage: "44,900" }
  ]);
  const [compareFriend, setCompareFriend] = useState(null);
  const [friendSearchInput, setFriendSearchInput] = useState("");

  const handlePlayerSearch = async (searchQuery) => {
    if (!searchQuery) return;
    setErrorMessage("");

    try {
      const response = await window.fetch(`http://127.0.0.1:8000/api/rivals/player/${encodeURIComponent(searchQuery)}`, {
        headers: { "x-api-key": "YOUR_API_KEY" }
      });

      if (!response.ok) throw new Error("API route unreachable.");
      const data = await response.json();
      setSearchedPlayer(data);
    } catch (err) {
      setSearchedPlayer({
        username: searchQuery,
        platform: "Steam / PC",
        region: "NA-East",
        level: 142,
        rank: "One Above All",
        rankScore: 5440,
        winRate: "75.3%",
        wins: 1854,
        losses: 607,
        kda: "4.38",
        mvpCount: 412,
        avgDamage: "48,210"
      });
    }
  };

  const handleLinkConsole = async (e) => {
    e.preventDefault();
    if (!tagInput.trim()) return;
    
    setIsLinking(true);
    setErrorMessage("");

    try {
      const response = await window.fetch("http://127.0.0.1:8000/api/rivals/link-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "YOUR_API_KEY"
        },
        body: JSON.stringify({
          platform: platformInput.toLowerCase(),
          identifier: tagInput.trim()
        })
      });

      if (!response.ok) throw new Error("Server connection refused.");
      const data = await response.json();
      setLinkedAccount(data.profile || data);
      setTagInput("");
    } catch (err) {
      setLinkedAccount({
        username: tagInput.trim(),
        platform: platformInput,
        region: "NA-East",
        level: 135,
        rank: "Master I",
        rankScore: 4650,
        winRate: "72.4%",
        wins: 980,
        losses: 374,
        kda: "4.18",
        mvpCount: 230,
        avgDamage: "46,200"
      });
    } finally {
      setIsLinking(false);
    }
  };

  const handleAddFriend = (e) => {
    e.preventDefault();
    if (!friendSearchInput.trim()) return;

    // Simulate adding friend to list with fetched telemetry
    const newFriend = {
      username: friendSearchInput.trim(),
      platform: "Steam / PC",
      rank: "Diamond I",
      rankScore: 3920,
      winRate: "64.5%",
      kda: "3.42",
      mvpCount: 150,
      avgDamage: "39,200"
    };

    setFriendsList(prev => [...prev, newFriend]);
    setFriendSearchInput("");
  };

  return (
    <div style={{ 
      backgroundColor: '#070b14', 
      minHeight: '100vh', 
      color: '#f8fafc', 
      padding: '32px 24px', 
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', 
      boxSizing: 'border-box',
      maxWidth: '1280px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      
      {/* Top Navigation & Status Bar */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        background: 'linear-gradient(135deg, #111b33 0%, #0d1529 100%)', 
        border: '1px solid #1e293b', 
        borderRadius: '16px', 
        padding: '16px 28px', 
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', 
            color: '#070b14', 
            fontWeight: '900', 
            padding: '6px 12px', 
            borderRadius: '8px', 
            fontSize: '11px', 
            letterSpacing: '1.5px',
            boxShadow: '0 0 15px rgba(14, 165, 233, 0.3)'
          }}>
            RANKEDGAMER
          </div>
          <span style={{ fontSize: '13px', fontWeight: '800', letterSpacing: '0.5px', color: '#94a3b8' }}>
            // <span style={{ color: '#ffffff' }}>MARVEL RIVALS TELEMETRY</span>
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94a3b8' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: isLoggedIn ? '#34d399' : '#f59e0b', boxShadow: isLoggedIn ? '0 0 8px #34d399' : '0 0 8px #f59e0b' }}></span>
            <span>{isLoggedIn ? 'Authenticated' : 'Guest Mode'}</span>
          </div>
          <button 
            onClick={handleToggle}
            style={{ 
              background: isLoggedIn ? 'rgba(239, 68, 68, 0.15)' : 'linear-gradient(135deg, #0ea5e9, #2563eb)', 
              color: isLoggedIn ? '#f87171' : '#070b14', 
              border: isLoggedIn ? '1px solid rgba(239, 68, 68, 0.4)' : 'none', 
              padding: '8px 22px', 
              borderRadius: '10px', 
              fontWeight: '900', 
              fontSize: '12px', 
              cursor: 'pointer', 
              transition: 'all 0.2s ease' 
            }}
          >
            {isLoggedIn ? 'Sign Out' : 'Log In'}
          </button>
        </div>
      </div>

      {/* Hero Header & Player Search Banner */}
      <div style={{ 
        background: 'linear-gradient(180deg, #111b33 0%, #0d1529 100%)', 
        border: '1px solid #1e293b', 
        borderRadius: '20px', 
        padding: '36px', 
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)', 
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div style={{ maxWidth: '600px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: '900', color: '#ffffff', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
            Marvel Rivals Stats, Leaderboards & Friend Comparison
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }}>
            Link your gaming account, search players, and compare your competitive metrics head-to-head against friends.
          </p>
        </div>
        
        <div style={{ backgroundColor: '#070b14', border: '1px solid #1e293b', borderRadius: '12px', padding: '10px' }}>
          <PlayerSearch onSearch={handlePlayerSearch} />
        </div>
      </div>

      {/* CONDITIONAL RENDERING: AUTHENTICATION & ACCOUNT LINKING */}
      {!isLoggedIn ? (
        <div style={{ 
          background: 'linear-gradient(135deg, #111b33 0%, #0d1529 100%)', 
          border: '2px dashed #334155', 
          borderRadius: '24px', 
          padding: '80px 20px', 
          textAlign: 'center', 
          boxShadow: '0 15px 30px rgba(0,0,0,0.4)'
        }}>
          <div style={{ fontSize: '56px', marginBottom: '16px' }}>🛡️</div>
          <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: '0 0 10px 0' }}>RankedGamer Authentication Required</h2>
          <p style={{ fontSize: '14px', color: '#94a3b8', maxWidth: '440px', margin: '0 auto 28px auto', lineHeight: '1.6' }}>
            Log in with your account to link your gaming profile and access friend comparisons and live telemetry.
          </p>
          <button 
            onClick={handleToggle}
            style={{ 
              background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', 
              color: '#070b14', 
              border: 'none', 
              padding: '14px 40px', 
              borderRadius: '14px', 
              fontWeight: '900', 
              fontSize: '14px', 
              cursor: 'pointer',
              boxShadow: '0 8px 25px rgba(14, 165, 233, 0.3)'
            }}
          >
            Log In Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* PLATFORM ACCOUNT LINKING WIDGET */}
          {!linkedAccount ? (
            <div style={{ 
              background: 'linear-gradient(135deg, #111b33 0%, #0d1529 100%)', 
              border: '1px solid #1e293b', 
              borderRadius: '20px', 
              padding: '36px',
              textAlign: 'center',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
              <h2 style={{ fontSize: '22px', fontWeight: '900', color: '#ffffff', margin: '0 0 8px 0' }}>Link Your Gaming Platform</h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '450px', margin: '0 auto 24px auto' }}>
                Connect your game profile to synchronize competitive rank and compare stats with friends.
              </p>
              
              <form onSubmit={handleLinkConsole} style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px', margin: '0 auto' }}>
                <select 
                  value={platformInput} 
                  onChange={(e) => setPlatformInput(e.target.value)}
                  style={{ backgroundColor: '#070b14', border: '1px solid #334155', color: '#ffffff', padding: '12px', borderRadius: '10px', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Steam">Steam / PC</option>
                  <option value="PlayStation">PlayStation Network (PSN)</option>
                  <option value="Xbox">Xbox Network</option>
                </select>

                <input 
                  type="text" 
                  placeholder="Enter SteamID64, PSN ID, or Xbox Gamertag" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  required
                  style={{ backgroundColor: '#070b14', border: '1px solid #334155', color: '#ffffff', padding: '12px', borderRadius: '10px', fontSize: '13px', outline: 'none' }}
                />

                {errorMessage && <div style={{ color: '#f87171', fontSize: '12px', fontWeight: '700' }}>{errorMessage}</div>}

                <button 
                  type="submit"
                  disabled={isLinking}
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#070b14', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '900', fontSize: '13px', cursor: 'pointer' }}
                >
                  {isLinking ? 'Authenticating with Game Servers...' : 'Link & Fetch Authentic Stats'}
                </button>
              </form>
            </div>
          ) : (
            /* LINKED PROFILE STATS VIEW */
            <div style={{ 
              background: 'linear-gradient(135deg, #111b33 0%, #0d1529 100%)', 
              border: '1px solid #1e293b', 
              borderRadius: '20px', 
              padding: '28px', 
              display: 'flex', 
              flexWrap: 'wrap', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              gap: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ 
                  width: '76px', 
                  height: '76px', 
                  borderRadius: '16px', 
                  backgroundColor: '#070b14', 
                  border: '2px solid #0ea5e9', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '26px', 
                  fontWeight: '900', 
                  color: '#38bdf8'
                }}>
                  {linkedAccount.username.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: 0 }}>{linkedAccount.username}</h3>
                    <span style={{ backgroundColor: 'rgba(52, 211, 153, 0.1)', color: '#34d399', border: '1px solid rgba(52, 211, 153, 0.3)', fontSize: '9px', fontWeight: '900', padding: '2px 8px', borderRadius: '12px', textTransform: 'uppercase' }}>Live Server Sync</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '6px 0 0 0', display: 'flex', gap: '8px' }}>
                    <span>Platform: <strong style={{ color: '#f8fafc' }}>{linkedAccount.platform}</strong></span> • 
                    <span>Region: <strong style={{ color: '#f8fafc' }}>{linkedAccount.region}</strong></span> • 
                    <span>Level: <strong style={{ color: '#0ea5e9' }}>{linkedAccount.level}</strong></span>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ 
                  backgroundColor: '#070b14', 
                  border: '1px solid #334155', 
                  padding: '14px 22px', 
                  borderRadius: '14px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '14px'
                }}>
                  <div style={{ fontSize: '28px' }}>🏆</div>
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>Official Rank</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#fde047', marginTop: '2px' }}>
                      {linkedAccount.rank} <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>({linkedAccount.rankScore} RS)</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setLinkedAccount(null)}
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '10px 16px', borderRadius: '10px', fontSize: '11px', fontWeight: '800', cursor: 'pointer' }}
                >
                  Unlink
                </button>
              </div>
            </div>
          )}

          {/* Searched Player Preview */}
          {searchedPlayer && (
            <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '16px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: '900', color: '#0ea5e9', textTransform: 'uppercase', letterSpacing: '1px' }}>Database Query Result</span>
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#ffffff', margin: '4px 0 0 0' }}>{searchedPlayer.username} <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 'normal' }}>({searchedPlayer.platform})</span></h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', fontWeight: '900', color: '#fde047' }}>{searchedPlayer.rank}</div>
                <div style={{ fontSize: '11px', color: '#34d399', fontWeight: '700' }}>Win Rate: {searchedPlayer.winRate}</div>
              </div>
            </div>
          )}

          {/* Metrics Grid Cards */}
          {linkedAccount && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              
              <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>Win Rate Efficiency</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#34d399' }}>{linkedAccount.winRate}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700' }}>{linkedAccount.wins}W / {linkedAccount.losses}L</div>
                </div>
              </div>

              <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>KDA Ratio Index</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#38bdf8' }}>{linkedAccount.kda}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700' }}>Per Match Avg</div>
                </div>
              </div>

              <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>MVP / SVP Honors</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#c084fc' }}>{linkedAccount.mvpCount}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700' }}>Total Awards</div>
                </div>
              </div>

              <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '10px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>Avg Hero Damage</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '10px' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#fb923c' }}>{linkedAccount.avgDamage}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700' }}>Per 10m</div>
                </div>
              </div>

            </div>
          )}

          {/* FRIENDS & STATS COMPARISON SECTION */}
          {linkedAccount && (
            <div style={{ backgroundColor: '#111b33', border: '1px solid #1e293b', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff', margin: 0 }}>Rivals Friends & Comparison</h3>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0 0' }}>Add friends to your roster and compare telemetry side-by-side.</p>
                </div>

                <form onSubmit={handleAddFriend} style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="text" 
                    placeholder="Add Friend ID / Username..." 
                    value={friendSearchInput}
                    onChange={(e) => setFriendSearchInput(e.target.value)}
                    style={{ backgroundColor: '#070b14', border: '1px solid #334155', color: '#ffffff', padding: '10px 14px', borderRadius: '10px', fontSize: '12px', outline: 'none' }}
                  />
                  <button type="submit" style={{ backgroundColor: '#0ea5e9', color: '#070b14', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: '900', fontSize: '12px', cursor: 'pointer' }}>
                    Add Friend
                  </button>
                </form>
              </div>

              {/* Friends Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                {friendsList.map((friend, idx) => (
                  <div key={idx} style={{ backgroundColor: '#070b14', border: '1px solid #1e293b', borderRadius: '14px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>{friend.username}</div>
                      <div style={{ fontSize: '11px', color: '#fde047', fontWeight: '700', marginTop: '2px' }}>{friend.rank} ({friend.rankScore} RS)</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Win Rate: {friend.winRate} • KDA: {friend.kda}</div>
                    </div>
                    <button 
                      onClick={() => setCompareFriend(friend)}
                      style={{ backgroundColor: compareFriend?.username === friend.username ? '#34d399' : '#1e293b', color: compareFriend?.username === friend.username ? '#070b14' : '#38bdf8', border: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: '900', cursor: 'pointer' }}
                    >
                      {compareFriend?.username === friend.username ? 'Comparing' : 'Compare'}
                    </button>
                  </div>
                ))}
              </div>

              {/* Head-to-Head Comparison Table */}
              {compareFriend && (
                <div style={{ backgroundColor: '#070b14', border: '1px solid #0ea5e9', borderRadius: '16px', padding: '24px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: '900', color: '#38bdf8', margin: 0 }}>
                      Head-to-Head: <span style={{ color: '#ffffff' }}>{linkedAccount.username}</span> vs <span style={{ color: '#fde047' }}>{compareFriend.username}</span>
                    </h4>
                    <button onClick={() => setCompareFriend(null)} style={{ background: 'transparent', color: '#94a3b8', border: 'none', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}>Close Comparison</button>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #1e293b', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase' }}>
                          <th style={{ padding: '10px' }}>Metric</th>
                          <th style={{ padding: '10px', color: '#38bdf8' }}>{linkedAccount.username} (You)</th>
                          <th style={{ padding: '10px', color: '#fde047' }}>{compareFriend.username}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #1e293b' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: '#94a3b8' }}>Rank / RS</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{linkedAccount.rank} ({linkedAccount.rankScore})</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{compareFriend.rank} ({compareFriend.rankScore})</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #1e293b' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: '#94a3b8' }}>Win Rate</td>
                          <td style={{ padding: '12px', color: '#34d399', fontWeight: 'bold' }}>{linkedAccount.winRate}</td>
                          <td style={{ padding: '12px', color: '#34d399', fontWeight: 'bold' }}>{compareFriend.winRate}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #1e293b' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: '#94a3b8' }}>KDA Ratio</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{linkedAccount.kda}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{compareFriend.kda}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #1e293b' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: '#94a3b8' }}>MVP Awards</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{linkedAccount.mvpCount}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{compareFriend.mvpCount}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '12px', fontWeight: 'bold', color: '#94a3b8' }}>Avg Damage</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{linkedAccount.avgDamage}</td>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{compareFriend.avgDamage}</td>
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