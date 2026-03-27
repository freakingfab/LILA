// Main App Component
// Orchestrates the entire application flow

import React, { useState, useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import Auth from './components/Auth';
import GameBoard from './components/GameBoard';
import Matchmaking from './components/Matchmaking';
import Leaderboard from './components/Leaderboard';
import './styles/App.css';

function App() {
  const {
    auth,
    game,
    showGameBoard,
    showLeaderboard,
    showMatchmaking,
    error,
    notification,
    setShowGameBoard,
    setShowLeaderboard,
    setShowMatchmaking,
    setError,
    setNotification,
    logout,
    resetGame,
    resetMatchmaking,
  } = useGameStore();

  const [currentView, setCurrentView] = useState<'auth' | 'menu' | 'game' | 'matchmaking' | 'leaderboard'>('auth');

  useEffect(() => {
    if (!auth.isAuthenticated) {
      setCurrentView('auth');
    } else {
      setCurrentView('menu');
    }
  }, [auth.isAuthenticated]);

  const handleAuthSuccess = () => {
    setCurrentView('menu');
  };

  const handleGameFound = (roomId: string) => {
    setCurrentView('game');
  };

  const handleGameEnd = (winner: string | null) => {
    setTimeout(() => {
      setCurrentView('menu');
      resetGame();
      resetMatchmaking();
    }, 3000);
  };

  const handleLogout = () => {
    logout();
    resetGame();
    resetMatchmaking();
    setCurrentView('auth');
  };

  const handlePlayClick = () => {
    setCurrentView('matchmaking');
  };

  const handleLeaderboardClick = () => {
    setCurrentView('leaderboard');
  };

  const handleBackToMenu = () => {
    setCurrentView('menu');
    resetGame();
    resetMatchmaking();
  };

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification, setNotification]);

  // Auto-dismiss errors
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, setError]);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-container">
          <h1 className="app-title">🎮 Tic-Tac-Toe Online</h1>
          {auth.isAuthenticated && (
            <div className="header-info">
              <span className="user-info">Welcome, {auth.username}!</span>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {currentView === 'auth' && <Auth onAuthSuccess={handleAuthSuccess} />}

        {currentView === 'menu' && (
          <div className="menu-container">
            <div className="menu-card">
              <h2>Main Menu</h2>
              <div className="menu-buttons">
                <button className="btn btn-primary btn-large" onClick={handlePlayClick}>
                  🎯 Play Game
                </button>
                <button className="btn btn-secondary btn-large" onClick={handleLeaderboardClick}>
                  🏆 Leaderboard
                </button>
              </div>
            </div>
          </div>
        )}

        {currentView === 'matchmaking' && (
          <>
            <button className="btn-back" onClick={handleBackToMenu}>
              ← Back to Menu
            </button>
            <Matchmaking onGameFound={handleGameFound} />
          </>
        )}

        {currentView === 'game' && (
          <>
            <GameBoard onGameEnd={handleGameEnd} />
            {game?.gameStatus === 'finished' && (
              <button className="btn-back" onClick={handleBackToMenu}>
                ← Back to Menu
              </button>
            )}
          </>
        )}

        {currentView === 'leaderboard' && (
          <>
            <button className="btn-back" onClick={handleBackToMenu}>
              ← Back to Menu
            </button>
            <Leaderboard />
          </>
        )}
      </main>

      {/* Notifications */}
      {notification && (
        <div className="notification notification-success">
          {notification}
        </div>
      )}

      {/* Error Messages */}
      {error && (
        <div className="notification notification-error">
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
