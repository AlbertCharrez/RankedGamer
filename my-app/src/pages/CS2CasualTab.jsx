import React, { useState, useEffect } from 'react';
import SearchBubble from '../components/SearchBubble/SearchBubble';
import StatCard from '../components/SearchBubble/Cs2cmp';
import { parseSteamId } from '../features/profile/accounts';

export default function CS2CasualTab({ onBack }) {
  const [playerData, setPlayerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live data from FACEIT api allowing either nicknames or steam ids
  useEffect(() => {
    const fetchFaceitData = async () => {
      if (!searchQuery) return;
      setLoading(true);
      setError(null);

      try {
        const trimmed = searchQuery.trim();
        const steamId = parseSteamId(trimmed);

        const endpoint = steamId
          ? `https://open.faceit.com/data/v4/players?game=cs2&game_player_id=${steamId}`
          : `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(trimmed)}`;

        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_FACEIT_API_KEY}`,
          },
        });

        if (!response.ok) {
          throw new Error(
            `FACEIT API Error: ${response.status} - ${response.statusText}`
          );
        }

        const data = await response.json();
        setPlayerData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFaceitData();
  }, [searchQuery]);  

  // Casual stat cards (Focusing on profile, region, and activity status instead of ELO/Levels)
  const casualCards = [
    { 
      type: 'combined', 
      label: 'Player Profile', 
      value: playerData?.nickname || 'Unknown', 
      sub: 'FACEIT Nickname', 
      secondLabel: 'Country', 
      secondValue: playerData?.country?.toUpperCase() || 'N/A', 
      secondSub: 'Region' 
    },
    { type: 'rival', label: 'Recent Activity', player: playerData?.nickname || 'Unknown', headToHead: 'Active', detail: `Membership: ${playerData?.membership_type || 'Free'}` },
    { label: 'Platform ID', value: playerData?.player_id ? 'Connected' : 'Unlinked', sub: 'FACEIT Verified' },
    { label: 'CS2 Access', value: playerData?.activated_games?.includes('cs2') ? 'Enabled' : 'Inactive', sub: 'Game Status' },
    { label: 'Queue State', value: playerData?.status || 'Online', sub: 'Casual Lobby' }
  ];

  return (
    <div
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.75)), url('/background2cs2.jpg')`,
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
        ← Back to Main CS2 Page
      </button>

      <h2 style={{ marginBottom: '15px' }}>Casual CS2 Statistics</h2>
      
      {/* Fixed SearchBubble props so input tracking works properly */}
      <SearchBubble 
        value={searchQuery} 
        onChange={(e) => setSearchQuery(e.target.value)} 
        placeholder="Search Steam ID or Nickname..." 
      />

      {loading && <p style={{ color: '#fb923c', marginTop: '10px' }}>Loading live FACEIT stats...</p>}
      {error && <p style={{ color: '#ef4444', marginTop: '10px' }}>Error loading data: {error}</p>}

      {/* Card Grid layout */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.5rem', 
          marginTop: '2rem' 
        }}
      >
        {casualCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>
    </div>
  );
}