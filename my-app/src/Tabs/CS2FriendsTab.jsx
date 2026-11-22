import React, { useState } from 'react';
import PlayerSearch from "../Components/PlayerSearch";

export default function CS2FriendsTab({ onBack }) {
  const [showOffline, setShowOffline] = useState(true);

  // Mock friends list (up to 11 rows to fit neatly between the template lines)
  const friendsList = [
    { name: 'Shadow_Viper', status: 'Online • In Match (Inferno)', rank: 'Level 9', kd: '1.42 K/D', isOnline: true },
    { name: 'xX_Shadow_Xx', status: 'Online • Competitive Queue', rank: 'Level 8', kd: '1.28 K/D', isOnline: true },
    { name: 'AwpGod_99', status: 'Online • In Lobby', rank: 'Level 7', kd: '1.15 K/D', isOnline: true },
    { name: 'NeonStriker', status: 'Online • Warmup Deathmatch', rank: 'Level 6', kd: '1.08 K/D', isOnline: true },
    { name: 'TacticalGhost', status: 'Offline • 2 hours ago', rank: 'Level 5', kd: '0.98 K/D', isOnline: false },
    { name: 'GlobalEliteDad', status: 'Offline • Yesterday', rank: 'Level 10', kd: '1.51 K/D', isOnline: false },
    { name: 'ClutchKing', status: 'Offline • 3 days ago', rank: 'Level 6', kd: '1.12 K/D', isOnline: false },
  ];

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
          {showOffline ? 'Hide Offline Friends' : `Show Offline Friends (${friendsList.filter(f => !f.isOnline).length})`}
        </button>
      </div>

      <h2 style={{ marginBottom: '15px' }}>CS2 Friends & Squad</h2>
      <PlayerSearch />

      {/* Roster Container using your uploaded Magnific line template */}
      <div
        style={{
          position: 'relative',
          maxWidth: '720px',
          aspectRatio: '925 / 1058', // Matches the exact dimensions of your image
          margin: '2rem auto 0',
          backgroundImage: `url('/magnific_gamenighttemplatedesign232151007265_huAbaqrvqL.png')`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.8)',
          padding: '4.2% 9.5% 6% 9.5%', // Aligns content inside the red header & side margins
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
          <span>Rank / K/D</span>
        </div>

        {/* Friend Rows spaced to sit between the 11 horizontal red lines */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: '1.2%' }}>
          {displayedFriends.map((friend, index) => (
            <div
              key={index}
              style={{
                height: '8.35%', // Matches the vertical spacing between each red line
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 10px',
                opacity: friend.isOnline ? 1 : 0.55,
                transition: 'opacity 0.2s ease',
              }}
            >
              {/* Left side: Status dot, Name, and Activity */}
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

              {/* Right side: Level & K/D */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem' }}>
                <span style={{ color: '#ff4655', fontWeight: '700' }}>{friend.rank}</span>
                <span style={{ color: '#e0e0e0', fontWeight: '600' }}>{friend.kd}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}