// Authentication Component
// Handles user login and registration

import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { nakamaClient } from '../services/nakama';
import '../styles/Auth.css';

interface AuthProps {
  onAuthSuccess?: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const { setAuth, setError, setNotification } = useGameStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Email and password required');
      return;
    }

    setLoading(true);

    try {
      const result = await nakamaClient.authenticate(email, password);

      if (result.success) {
        setAuth({
          userId: result.userId,
          username: result.user.user.username || email,
          token: result.token,
          isAuthenticated: true,
        });

        setNotification(`Welcome, ${result.user.user.username || email}!`);
        onAuthSuccess?.();
      } else {
        setError('Authentication failed');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setError('Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Tic-Tac-Toe</h1>
        <p className="tagline">Play Online with Friends</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-toggle">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            className="link-button"
            onClick={() => setIsLogin(!isLogin)}
            disabled={loading}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
