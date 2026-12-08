import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ searchQuery = '', onSearchChange, onSearchSubmit }) => {
  const location = useLocation();
  const path = location.pathname;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(e);
    }
  };

  return (
    <header className="tf-nav">
      <div className="tf-nav-inner">
        <div className="tf-brand">
          <Link to="/">
            <img
              src="/images/tuneflow.svg"
              alt="TuneFlow Logo"
            />
          </Link>
        </div>

        <div className="tf-search-wrap">
          <form className="tf-search" onSubmit={handleSubmit}>
            <input
              id="q"
              name="q"
              type="text"
              placeholder="Search songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            />
          </form>

          <div className="tf-filter-group">
            <Link
              to="/songs"
              className={`tf-chip ${path === '/songs' ? 'active' : ''}`}
            >
              Songs
            </Link>
            <Link
              to="/albums"
              className={`tf-chip ${path === '/albums' ? 'active' : ''}`}
            >
              Albums
            </Link>
            <Link
              to="/library"
              className={`tf-chip ${path === '/library' ? 'active' : ''}`}
            >
              Library
            </Link>
            <Link
              to="/playlist"
              className={`tf-chip ${path === '/playlist' ? 'active' : ''}`}
            >
              Playlist
            </Link>
            <Link
              to="/liked"
              className={`tf-chip ${path === '/liked' ? 'active' : ''}`}
            >
              Liked
            </Link>
          </div>
        </div>

        <nav className="tf-auth-links">
          <Link to="/login">Login</Link>
          <Link to="/login">Register</Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;