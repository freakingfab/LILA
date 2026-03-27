// Leaderboard Component
// Displays global rankings and player statistics

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { nakamaClient } from '../services/nakama';
import '../styles/Leaderboard.css';

export const Leaderboard: React.FC = () => {
  const { leaderboard, playerStats, setLeaderboard, setPlayerStats, setError, auth } = useGameStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'global' | 'stats'>('global');
  const [limit, setLimit] = useState(50);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    fetchLeaderboard();
    if (auth.userId) {
      fetchPlayerStats();
    }
  }, [auth.userId]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const result = await nakamaClient.getLeaderboard(limit, offset);
      if (result.success) {
        setLeaderboard(result.leaderboard);
      } else {
        setError('Failed to fetch leaderboard');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setError('Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlayerStats = async () => {
    if (!auth.userId) return;

    try {
      const result = await nakamaClient.getPlayerStats(auth.userId);
      if (result.success) {
        setPlayerStats(result.stats);
      }
    } catch (error) {
      console.error('Error fetching player stats:', error);
    }
  };

  const handleRefresh = () => {
    fetchLeaderboard();
    fetchPlayerStats();
  };

  const handlePrevious = () => {
    setOffset(Math.max(0, offset - limit));
    fetchLeaderboard();
  };

  const handleNext = () => {
    setOffset(offset + limit);
    fetchLeaderboard();
  };

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h2>Leaderboard</h2>
        <button className="btn-refresh" onClick={handleRefresh} disabled={loading}>
          ↻ Refresh
        </button>
      </div>

      <div className="leaderboard-tabs">
        <button
          className={`tab ${activeTab === 'global' ? 'active' : ''}`}
          onClick={() => setActiveTab('global')}
        >
          Global Rankings
        </button>
        {auth.userId && (
          <button
            className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            My Stats
          </button>
        )}
      </div>

      {activeTab === 'global' && (
        <div className="leaderboard-content">
          {loading ? (
            <div className="loading">Loading...</div>
          ) : leaderboard.length > 0 ? (
            <>
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th className="rank">Rank</th>
                    <th className="player">Player</th>
                    <th className="wins">Wins</th>
                    <th className="losses">Losses</th>
                    <th className="draws">Draws</th>
                    <th className="winRate">Win Rate</th>
                    <th className="streak">Win Streak</th>
                    <th className="total">Total Games</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((player, index) => (
                    <tr
                      key={player.userId}
                      className={auth.userId === player.userId ? 'current-player' : ''}
                    >
                      <td className="rank">
                        <span className="rank-badge">
                          {offset + index + 1}
                          {offset + index + 1 === 1 && ' 🥇'}
                          {offset + index + 1 === 2 && ' 🥈'}
                          {offset + index + 1 === 3 && ' 🥉'}
                        </span>
                      </td>
                      <td className="player">{player.username || player.userId}</td>
                      <td className="wins">{player.wins}</td>
                      <td className="losses">{player.losses}</td>
                      <td className="draws">{player.draws}</td>
                      <td className="winRate">
                        {player.totalGames > 0 ? (player.winRate * 100).toFixed(1) : '0'}%
                      </td>
                      <td className="streak">
                        <span className={`streak-badge ${player.winStreak > 0 ? 'active' : ''}`}>
                          {player.winStreak}
                        </span>
                      </td>
                      <td className="total">{player.totalGames}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="pagination">
                <button
                  className="btn btn-secondary"
                  onClick={handlePrevious}
                  disabled={offset === 0 || loading}
                >
                  ← Previous
                </button>
                <span className="pagination-info">
                  Showing {offset + 1} - {Math.min(offset + limit, leaderboard.length)} of{' '}
                  {leaderboard.length}
                </span>
                <button
                  className="btn btn-secondary"
                  onClick={handleNext}
                  disabled={leaderboard.length < limit || loading}
                >
                  Next →
                </button>
              </div>
            </>
          ) : (
            <div className="empty">No players on leaderboard yet</div>
          )}
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="leaderboard-content">
          {playerStats ? (
            <div className="player-stats">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-label">Rank</div>
                  <div className="stat-value rank-value">
                    #{playerStats.rank}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Total Games</div>
                  <div className="stat-value">{playerStats.totalGames}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Wins</div>
                  <div className="stat-value wins-value">{playerStats.wins}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Losses</div>
                  <div className="stat-value losses-value">{playerStats.losses}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Draws</div>
                  <div className="stat-value">{playerStats.draws}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Win Rate</div>
                  <div className="stat-value">
                    {playerStats.totalGames > 0
                      ? (playerStats.winRate * 100).toFixed(1)
                      : '0'}%
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Current Streak</div>
                  <div className="stat-value streak-value">
                    {playerStats.winStreak}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Player ID</div>
                  <div className="stat-value small">{playerStats.userId}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty">No statistics available. Play some games to see your stats!</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
