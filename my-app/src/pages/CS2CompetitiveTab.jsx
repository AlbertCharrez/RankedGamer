import React, { useState, useEffect } from 'react';
import SearchBubble from '../components/SearchBubble/SearchBubble';
import StatCard from '../components/SearchBubble/Cs2cmp';
import { parseSteamId } from '../features/profile/accounts';

export default function CS2CompetitiveTab({ onBack }) {
  const [playerData, setPlayerData] = useState(null);
  const [cs2Stats, setCs2Stats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live FACEIT stats and lifetime stats supporting nicknames or Steam IDs/URLs
  useEffect(() => {
    const fetchFaceitData = async () => {
      if (!searchQuery) return;
      setLoading(true);
      setError(null);
      setPlayerData(null);
      setCs2Stats(null);

      try {
        const trimmed = searchQuery.trim();
        const steamId = parseSteamId(trimmed);

        const endpoint = steamId
          ? `https://open.faceit.com/data/v4/players?game=cs2&game_player_id=${steamId}`
          : `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(trimmed)}`;

        const headers = {
          Authorization: `Bearer ${import.meta.env.VITE_FACEIT_API_KEY}`,
        };

        const response = await fetch(endpoint, { headers });
        if (!response.ok) {
          throw new Error(`Failed to fetch player stats (${response.statusText})`);
        }

        const data = await response.json();
        setPlayerData(data);

        // Fetch lifetime stats using player_id
        if (data?.player_id) {
          const statsRes = await fetch(
            `https://open.faceit.com/data/v4/players/${data.player_id}/stats/cs2`,
            { headers }
          );
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            setCs2Stats(statsData?.lifetime || null);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFaceitData();
  }, [searchQuery]);  

  // Calculate stats for competitive cards
  const totalMatches = Number(cs2Stats?.Matches || 0);
  const totalWins = Number(cs2Stats?.Wins || 0);
  const totalLosses = Math.max(0, totalMatches - totalWins);
  const hsPercent = cs2Stats?.['Average Headshots %']
    ? `${cs2Stats['Average Headshots %']}%`
    : 'N/A';

  const recentResults = cs2Stats?.['Recent Results'] || [];
  const recentWins = recentResults.filter((r) => r === '1').length;
  const recentDisplay = recentResults.length > 0
    ? `${recentWins} / ${recentResults.length}`
    : 'N/A';

  // 8 Competitive Cards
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
      label: 'Total Wins',
      value: totalMatches ? totalWins.toString() : 'N/A',
      sub: 'Career Victories',
      secondLabel: 'Win / Loss',
      secondValue: totalMatches ? `${totalWins}W - ${totalLosses}L` : '0W - 0L',
      secondSub: `${cs2Stats?.['Win Rate %'] || 0}% Win Rate`,
    },
    {
      label: 'Recent Form',
      value: recentDisplay,
      sub: `Last ${recentResults.length || 10} Games Won`,
    },
    {
      label: 'Career Headshot %',
      value: hsPercent,
      sub: 'Precision Rating',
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
      
      <SearchBubble onSearch={(query) => setSearchQuery(query)} />

      {loading && <p style={{ color: '#fb923c', marginTop: '10px' }}>Loading live FACEIT stats...</p>}
      {error && <p style={{ color: '#ef4444', marginTop: '10px' }}>Error loading data: {error}</p>}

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