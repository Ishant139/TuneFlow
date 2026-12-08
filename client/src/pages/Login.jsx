import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSignup) {
      if (
        !formData.name ||
        !formData.email ||
        !formData.password ||
        !formData.confirmPassword
      ) {
        alert('Please fill in all fields');
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        alert('Passwords do not match!');
        return;
      }

      if (formData.password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }

      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        createdAt: new Date().toISOString()
      };

      localStorage.setItem('tuneflow_user', JSON.stringify(userData));
      localStorage.setItem('catifyy_user', JSON.stringify(userData));
      alert('Account created successfully! Welcome to TuneFlow 🎵');
      navigate('/');
    } else {
      if (!formData.email || !formData.password) {
        alert('Please enter your email and password');
        return;
      }

      const savedUser = JSON.parse(
        localStorage.getItem('tuneflow_user') ||
          localStorage.getItem('catifyy_user') ||
          '{}'
      );

      if (
        savedUser.email === formData.email &&
        savedUser.password === formData.password
      ) {
        alert(`Welcome back, ${savedUser.name}! 🎵`);
        navigate('/');
      } else {
        alert(
          'Invalid email or password. Please try again or sign up for a new account.'
        );
      }
    }
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  return (
    <div className="login-page">
      {/* Unified Navigation Header (Matches Home) */}
      <header className="nav">
        <div className="container nav-inner">
          <div className="brand">
            <Link to="/">
              <img
                id="logo-img"
                src={logoSrc}
                height="56"
                width="56"
                alt="TuneFlow Logo"
              />
            </Link>
          </div>

          <div className="search-wrap">
            <form
              className="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) navigate('/songs');
              }}
            >
              <input
                id="q"
                name="q"
                placeholder="Search songs, artists, albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            <div className="filters">
              <div className="filter-group">
                <label className="chip">
                  <Link to="/songs">Songs</Link>
                </label>
                <label className="chip">
                  <Link to="/albums">Albums</Link>
                </label>
                <label className="chip">
                  <Link to="/library">Library</Link>
                </label>
                <label className="chip">
                  <Link to="/playlist">Playlist</Link>
                </label>
                <label className="chip">
                  <Link to="/liked">Liked</Link>
                </label>
              </div>
            </div>
          </div>

          <nav className="nav-links">
            <button
              type="button"
              className="auth-link"
              onClick={() => setIsSignup(false)}
            >
              Login
            </button>
            <button
              type="button"
              className="auth-link"
              onClick={() => setIsSignup(true)}
            >
              Register
            </button>
          </nav>
        </div>
      </header>

      <main className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <img src={logoSrc} alt="TuneFlow" />
            </div>
            <h1>{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
            <p>
              {isSignup
                ? 'Join TuneFlow and start your musical journey'
                : 'Sign in to continue your musical journey'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {isSignup && (
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={isSignup}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>

            {isSignup && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required={isSignup}
                />
              </div>
            )}

            {!isSignup && (
              <div className="form-options">
                <label className="checkbox-label">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <a href="#forgot" className="forgot-link">
                  Forgot password?
                </a>
              </div>
            )}

            <button type="submit" className="submit-btn">
              {isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <div className="social-login">
            <button type="button" className="social-btn google-btn">
              Continue with Google
            </button>
            <button type="button" className="social-btn facebook-btn">
              Continue with Facebook
            </button>
            <button type="button" className="social-btn apple-btn">
              Continue with Apple
            </button>
          </div>

          <div className="login-footer">
            <p>
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={toggleMode}
                className="toggle-mode-btn"
              >
                {isSignup ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

        <div className="features-section">
          <h2>Why TuneFlow?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">♪</div>
              <h3>Unlimited Music</h3>
              <p>Access millions of songs from your favorite artists</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">☰</div>
              <h3>Custom Playlists</h3>
              <p>Create and share playlists with friends</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">♥</div>
              <h3>Save Favorites</h3>
              <p>Build your personal music library</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">↓</div>
              <h3>Offline Mode</h3>
              <p>Download songs and listen anywhere</p>
            </div>
          </div>
        </div>
      </main>

      <footer>
        <div className="container footer-grid">
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#help">Help</a>
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms</a>
          </div>
          <div className="social" aria-label="Social media">
            <a href="#twitter">Twitter</a>
            <a href="#instagram">Instagram</a>
            <a href="#youtube">YouTube</a>
          </div>
        </div>
      </footer>
    </div>
  );
}