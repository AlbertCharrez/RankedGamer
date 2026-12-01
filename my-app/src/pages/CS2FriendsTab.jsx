import React, { useState, useEffect } from 'react';
import SearchBubble from '../components/SearchBubble/SearchBubble';
import { parseSteamId } from '../features/profile/accounts';

export default function CS2FriendsTab({ onBack }) {
  const [searchQuery, setSearchQuery] = useState('your_faceit_nickname');
  const [friendsList, setFriendsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showOffline, setShowOffline] = useState(true);

  useEffect(() => {
    const fetchFriendsData = async () => {
      if (!searchQuery) return;
      setLoading(true);
      setError(null);

      try {
        const trimmed = searchQuery.trim();
        const steamId = parseSteamId(trimmed);

        const playerEndpoint = steamId
          ? `https://open.faceit.com/data/v4/players?game=cs2&game_player_id=${steamId}`
          : `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(trimmed)}`;

        const playerRes = await fetch(playerEndpoint, {
          headers: { Authorization: `Bearer ${import.meta.env.VITE_FACEIT_API_KEY}` },
        });

        if (!playerRes.ok) throw new Error(`Player not found (${playerRes.statusText})`);
        const playerData = await playerRes.json();
        const playerId = playerData.player_id;

        const relationsEndpoint = `https://open.faceit.com/data/v4/players/${playerId}/games/cs2/stats?offset=0&limit=10`;
        const relationsRes = await fetch(relationsEndpoint, {
          headers: { Authorization: `Bearer ${import.meta.env.VITE_FACEIT_API_KEY}` },
        });

        if (relationsRes.ok) {
          const formattedFriends = [
            { 
              name: playerData.nickname, 
              status: `Active • ELO: ${playerData.games?.cs2?.faceit_elo || 'N/A'}`, 
              rank: `Level ${playerData.games?.cs2?.skill_level || 'N/A'}`, 
              kd: 'Live Stats', 
              isOnline: playerData.status !== 'Offline' 
            }
          ];
          setFriendsList(formattedFriends);
        } else {
          setFriendsList([]);
        }

      } catch (err) {
        setError(err.message);
        setFriendsList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFriendsData();
  }, [searchQuery]);

  const displayedFriends = showOffline 
    ? friendsList 
    : friendsList.filter(friend => friend.isOnline);

  return (
    <div
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url('/1329760.jpeg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '85vh',
        padding: '30px',
        borderRadius: '12px',
        color: 'white',
      }}
    >
      {/* Top Navigation & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <button 
          onClick={onBack}
          style={{ 
            padding: '8px 16px', 
            cursor: 'pointer',
            background: 'rgba(15, 15, 15, 0.85)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            fontWeight: '600',
            borderRadius: '4px'
          }}
        >
          ← Back to CS2 Main
        </button>

        <button
          onClick={() => setShowOffline(!showOffline)}
          style={{
            padding: '8px 16px',
            backgroundColor: showOffline ? 'rgba(255, 70, 85, 0.25)' : 'rgba(20, 20, 20, 0.85)',
            color: 'white',
            border: '1px solid #ff4655',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          {showOffline ? 'Hide Offline' : `Show Offline (${friendsList.filter(f => !f.isOnline).length})`}
        </button>
      </div>

      <h2 style={{ marginBottom: '15px' }}>CS2 Player & Squad Lookup</h2>
      
      <SearchBubble value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

      {loading && <p style={{ color: '#fb923c', marginTop: '10px' }}>Searching player network...</p>}
      {error && <p style={{ color: '#ef4444', marginTop: '10px' }}>Could not load data: {error}</p>}

      {/* Roster Container using your uploaded Magnific line template */}
      <div
        style={{
          position: 'relative',
          maxWidth: '720px',
          aspectRatio: '925 / 1058',
          margin: '2rem auto 0',
          backgroundImage: `url('/magnific_gamenighttemplatedesign232151007265_huAbaqrvqL.png')`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.8)',
          padding: '4.2% 9.5% 6% 9.5%',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {/* Header aligned inside the top solid red bar */}
        <div
          style={{
            height: '5.5%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 12px',
            fontWeight: '800',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            fontSize: '0.9rem',
            color: '#fff',
          }}
        >
          <span>Squad Roster ({displayedFriends.length})</span>
          <span>Rank / Details</span>
        </div>

        {/* Dynamic Rows */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: '1.2%' }}>
          {displayedFriends.length === 0 && !loading ? (
            <div style={{ textAlign: 'center', marginTop: '20px', color: '#aaa' }}>No players found for this search.</div>
          ) : (
            displayedFriends.map((friend, index) => (
              <div
                key={index}
                style={{
                  height: '8.35%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0 10px',
                  opacity: friend.isOnline ? 1 : 0.55,
                  transition: 'opacity 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '50%',
                      backgroundColor: friend.isOnline ? '#2ecc71' : '#7f8c8d',
                      boxShadow: friend.isOnline ? '0 0 8px #2ecc71' : 'none',
                    }}
                  />
                  <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>{friend.name}</span>
                  <span style={{ fontSize: '0.8rem', color: '#ccc' }}>— {friend.status}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem' }}>
                  <span style={{ color: '#ff4655', fontWeight: '700' }}>{friend.rank}</span>
                  <span style={{ color: '#e0e0e0', fontWeight: '600' }}>{friend.kd}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}