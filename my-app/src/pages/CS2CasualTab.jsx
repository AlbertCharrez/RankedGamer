import React, { useState, useEffect } from 'react';
import SearchBubble from '../components/SearchBubble/SearchBubble';
import StatCard from '../components/SearchBubble/Cs2cmp';
import { parseSteamId } from '../features/profile/accounts';

export default function CS2CasualTab({ onBack }) {
  const [playerData, setPlayerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Change state name to searchQuery so it can hold nicknames OR Steam ids or steam urls
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live data from FACEIT api allowing either nuicknames or steam ids
  useEffect(() => {
    const fetchFaceitData = async () => {
      if (!searchQuery) return;
      setLoading(true);
      setError(null);

      try {
        const trimmed = searchQuery.trim();
        // Check if the input is a 17-digit Steam ID or Steam profile link simmilar to what the deadlock stuff uses
        const steamId = parseSteamId(trimmed);

        // build correct endpoint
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

  // Dynamically map API response to your stat cards (falling back to placeholders if loading)
  const casualCards = [
    { 
      type: 'combined', 
      label: 'FACEIT Level', 
      value: playerData?.games?.cs2?.skill_level ? `Level ${playerData.games.cs2.skill_level}` : 'N/A', 
      sub: 'Skill Group', 
      secondLabel: 'FACEIT ELO', 
      secondValue: playerData?.games?.cs2?.faceit_elo?.toString() || '0', 
      secondSub: 'Global Ranking' 
    },
    { type: 'rival', label: 'Last Match Status', player: playerData?.nickname || 'Unknown', headToHead: 'Active', detail: `Country: ${playerData?.country || 'N/A'}` },
    { label: 'Platform ID', value: playerData?.player_id ? 'Connected' : 'Unlinked', sub: 'FACEIT Verified' },
    { label: 'Steam Status', value: playerData?.activated_games?.includes('cs2') ? 'Active' : 'Inactive', sub: 'CS2 Enabled' },
    { label: 'Profile State', value: playerData?.status || 'Online', sub: 'Casual Queue' }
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
      <SearchBubble value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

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