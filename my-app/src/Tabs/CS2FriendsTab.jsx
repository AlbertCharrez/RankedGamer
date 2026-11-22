import React, { useState } from 'react';
import PlayerSearch from "../Components/PlayerSearch";
import StatCard from '../Components/Cs2cmp';

export default function CS2FriendsTab({ onBack }) {
  const [showOffline, setShowOffline] = useState(true);

  // Mock friends data (ready to be replaced by API calls once your key is connected)
  const friendsData = [
    { type: 'combined', label: 'Shadow_Viper', value: '1.42 K/D', sub: 'Level 9 • In Match (Inferno)', secondLabel: 'Headshot %', secondValue: '31.4%', secondSub: '245 Total HS' },
    { type: 'rival', label: 'Squad Rivalry', player: 'xX_Shadow_Xx', headToHead: '12 - 8', detail: 'You are leading the series' },
    { label: 'AwpGod_99', value: 'Level 7', sub: 'In Lobby (Waiting)', status: 'online' },
    { label: 'TacticalGhost', value: 'Level 5', sub: 'Offline (2 hours ago)', status: 'offline' },
    { label: 'GlobalEliteDad', value: 'Level 10', sub: 'Offline (Yesterday)', status: 'offline' }
  ];

  // Filter friends based on toggle state
  const filteredFriends = showOffline 
    ? friendsData 
    : friendsData.filter(friend => friend.status !== 'offline');

  return (
    <div
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.75)), url('/public/1329760.jpeg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '85vh',
        padding: '30px',
        borderRadius: '12px',
        color: 'white',
      }}
    >
      <button 
        onClick={onBack}
        style={{ 
          padding: '8px 16px', 
          marginBottom: '20px', 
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
        <h2>CS2 Friends & Squad</h2>
        
        {/* Toggle Offline Friends Button */}
        <button
          onClick={() => setShowOffline(!showOffline)}
          style={{
            padding: '6px 14px',
            backgroundColor: showOffline ? 'rgba(255, 70, 85, 0.2)' : 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: '1px solid #ff4655',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          {showOffline ? 'Hide Offline Friends' : 'Show Offline Friends'}
        </button>
      </div>

      <PlayerSearch />

      {/* Friends Card Grid Container */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.5rem', 
          marginTop: '2rem' 
        }}
      >
        {filteredFriends.map((friend, index) => (
          <StatCard key={index} {...friend} />
        ))}
      </div>
    </div>
  );
}