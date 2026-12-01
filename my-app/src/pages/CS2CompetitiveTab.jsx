import React, { useState, useEffect } from 'react';
import SearchBubble from '../components/SearchBubble/SearchBubble';
import StatCard from '../components/SearchBubble/Cs2cmp';
import { parseSteamId } from '../features/profile/accounts';

export default function CS2CompetitiveTab({ onBack }) {
  const [playerData, setPlayerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live FACEIT stats supporting nicknames or Steam IDs/URLs
  useEffect(() => {
    const fetchFaceitData = async () => {
      if (!searchQuery) return;
      setLoading(true);
      setError(null);
      setPlayerData(null);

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
          throw new Error(`Failed to fetch player stats (${response.statusText})`);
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

  // Dynamically map API response to your competitive card UI
  const competitiveCards = [
    { 
      type: 'combined', 
      label: 'FACEIT Level', 
      value: playerData?.games?.cs2?.skill_level ? `Level ${playerData.games.cs2.skill_level}` : 'N/A', 
      sub: 'Skill Group', 
      secondLabel: 'FACEIT ELO', 
      secondValue: playerData?.games?.cs2?.faceit_elo?.toString() || '0', 
      secondSub: 'Global Ranking' 
    },
    { 
      type: 'combined', 
      label: 'Player Info', 
      value: playerData?.nickname || 'Unknown', 
      sub: 'Nickname', 
      secondLabel: 'Country', 
      secondValue: playerData?.country || 'N/A', 
      secondSub: 'Region' 
    },
    { type: 'rival', label: 'Matchmaking Status', player: playerData?.games?.cs2?.region || 'EU/NA', headToHead: 'Active', detail: `Status: ${playerData?.status || 'Online'}` },
    { label: 'Platform ID', value: playerData?.player_id ? 'Connected' : 'Unlinked', sub: 'FACEIT Verified' },
    { label: 'CS2 Integration', value: playerData?.activated_games?.includes('cs2') ? 'Enabled' : 'Disabled', sub: 'Game Access' }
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
          fontWeight: '600'
        }}
      >
        ← Back to Main CS2 Page
      </button>

      <h2 style={{ marginBottom: '15px' }}>Competitive CS2 Statistics</h2>
      
      {/* Search input wired to state */}
      <SearchBubble value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

      {loading && <p style={{ color: '#fb923c', marginTop: '10px' }}>Loading live FACEIT stats...</p>}
      {error && <p style={{ color: '#ef4444', marginTop: '10px' }}>Error loading data: {error}</p>}

      {/* Card Grid structure preserving your exact UI */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.5rem', 
          marginTop: '2rem' 
        }}
      >
        {competitiveCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>
    </div>
  );
}