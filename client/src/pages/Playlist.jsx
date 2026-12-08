import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Playlist.css';

export default function Playlist() {
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef(null);

  const defaultPlaylists = [
    {
      id: 'default-1',
      name: 'Chill Vibes',
      cover: '/images/tuneflow.svg',
      songCount: 23,
      meta: '1h 32m'
    },
    {
      id: 'default-2',
      name: 'Workout Mix',
      cover: '/images/tuneflow.svg',
      songCount: 45,
      meta: '2h 48m'
    },
    {
      id: 'default-3',
      name: 'Road Trip Hits',
      cover: '/images/tuneflow.svg',
      songCount: 67,
      meta: '4h 12m'
    },
    {
      id: 'default-4',
      name: 'Study Focus',
      cover: '/images/tuneflow.svg',
      songCount: 31,
      meta: '2h 15m'
    }
  ];

  const sharedPlaylists = [
    {
      id: 'shared-1',
      name: 'Party Mix 2026',
      cover: '/images/tuneflow.svg',
      songCount: 38,
      meta: 'Shared with 5 friends'
    },
    {
      id: 'shared-2',
      name: 'Romantic Melodies',
      cover: '/images/tuneflow.svg',
      songCount: 24,
      meta: 'Shared with 2 friends'
    },
    {
      id: 'shared-3',
      name: 'Travel Vibes',
      cover: '/images/tuneflow.svg',
      songCount: 41,
      meta: 'Shared with 8 friends'
    }
  ];

  useEffect(() => {
    loadPlaylists();
    return () => {
      document.body.style.overflow = '';
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const loadPlaylists = () => {
    try {
      const tuneflowList = JSON.parse(
        localStorage.getItem('tuneflow_playlists') || '[]'
      );
      const legacyList = JSON.parse(
        localStorage.getItem('catifyy_playlists') || '[]'
      );
      const merged =
        Array.isArray(tuneflowList) && tuneflowList.length > 0
          ? tuneflowList
          : Array.isArray(legacyList)
          ? legacyList
          : [];
      setUserPlaylists(merged);
    } catch {
      setUserPlaylists([]);
    }
  };

  const deletePlaylist = (id) => {
    const playlist = userPlaylists.find((p) => p.id === id);
    if (!playlist) return;

    if (
      window.confirm(
        `Delete playlist "${playlist.name}"? This cannot be undone.`
      )
    ) {
      const updated = userPlaylists.filter((p) => p.id !== id);
      localStorage.setItem('tuneflow_playlists', JSON.stringify(updated));
      localStorage.setItem('catifyy_playlists', JSON.stringify(updated));
      setUserPlaylists(updated);
    }
  };

  const openPlaylistModal = (playlistId) => {
    const playlist = userPlaylists.find((p) => p.id === playlistId);
    if (!playlist) return;
    setCurrentPlaylist(playlist);
    setShowModal(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentPlaylist(null);
    document.body.style.overflow = '';
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCurrentSongIndex(-1);
    setIsPlaying(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const playSong = (index) => {
    if (
      !currentPlaylist ||
      !Array.isArray(currentPlaylist.songs) ||
      index < 0 ||
      index >= currentPlaylist.songs.length
    ) {
      return;
    }

    const song = currentPlaylist.songs[index];
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(
      song.src || song.audio || `/audio/${song.title.toLowerCase()}.mp3`
    );
    audio.addEventListener('ended', () => {
      if (index < currentPlaylist.songs.length - 1) {
        playSong(index + 1);
      } else {
        setIsPlaying(false);
        setCurrentSongIndex(-1);
      }
    });

    audio.play().catch((err) => console.error('Play error:', err));
    audioRef.current = audio;
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const resumeAudio = () => {
    if (audioRef.current) {
      audioRef.current.play().catch((err) => console.error('Play error:', err));
      setIsPlaying(true);
    } else if (currentPlaylist?.songs?.length > 0) {
      playSong(0);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setCurrentSongIndex(-1);
    setIsPlaying(false);
  };

  const matchesSearch = (name) =>
    (name || '').toLowerCase().includes(searchQuery.toLowerCase());

  const filteredUserPlaylists = userPlaylists.filter((p) =>
    matchesSearch(p.name)
  );
  const filteredDefaultPlaylists = defaultPlaylists.filter((p) =>
    matchesSearch(p.name)
  );
  const filteredSharedPlaylists = sharedPlaylists.filter((p) =>
    matchesSearch(p.name)
  );

  return (
    <div className="playlist-page">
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
            <form className="search" onSubmit={(e) => e.preventDefault()}>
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
                <label className="chip" data-active="true">
                  <Link to="/playlist">Playlist</Link>
                </label>
                <label className="chip">
                  <Link to="/liked">Liked</Link>
                </label>
              </div>
            </div>
          </div>

          <nav className="nav-links">
            <Link to="/login" className="auth-link">
              Login
            </Link>
            <Link to="/login" className="auth-link">
              Register
            </Link>
          </nav>
        </div>
      </header>

      <main className="container stack-32">
        {/* Hero Section */}
        <section className="playlist-hero">
          <h1>Your Playlists</h1>
          <p>
            Create, organize, and share your favorite music collections. Build
            the perfect soundtrack for every moment and mood.
          </p>

          <div className="create-options">
            <Link to="/create" className="create-btn create-btn-primary">
              <span>+ Create Your Own Playlist</span>
            </Link>
            <button
              type="button"
              className="create-btn"
              onClick={() => alert('Auto-generate coming soon!')}
            >
              <span>✦ Auto-Generate Playlist</span>
            </button>
          </div>
        </section>

        {/* My Playlists */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">My Playlists</h2>
            <span className="view-all-btn">
              Total {filteredUserPlaylists.length + filteredDefaultPlaylists.length}
            </span>
          </div>

          <div className="playlist-grid">
            {filteredUserPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                className="playlist-card"
                onClick={() => openPlaylistModal(playlist.id)}
              >
                <div className="playlist-artwork">
                  <img
                    src={playlist.cover || '/images/tuneflow.svg'}
                    alt={playlist.name}
                    onError={(e) => {
                      e.currentTarget.src = '/images/tuneflow.svg';
                    }}
                  />
                  <button
                    type="button"
                    className="playlist-play-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPlaylistModal(playlist.id);
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="playlist-delete-btn"
                    title="Delete playlist"
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(playlist.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
                <div className="playlist-info">
                  <h3>{playlist.name}</h3>
                  <div className="playlist-meta">
                    <span>
                      {playlist.songs?.length || 0} songs
                      {playlist.description ? ` • ${playlist.description}` : ''}
                    </span>
                  </div>
                  <div className="playlist-date">
                    <small>Created {formatDate(playlist.createdAt)}</small>
                  </div>
                </div>
              </div>
            ))}

            {filteredDefaultPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                className="playlist-card"
                onClick={() => alert('This is a demo playlist')}
              >
                <div className="playlist-artwork">
                  <img src={playlist.cover} alt={playlist.name} />
                  <button
                    type="button"
                    className="playlist-play-btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </div>
                <div className="playlist-info">
                  <h3>{playlist.name}</h3>
                  <div className="playlist-meta">
                    <span>
                      {playlist.songCount} songs • {playlist.meta}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recently Shared */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">Recently Shared</h2>
            <span className="view-all-btn">
              {filteredSharedPlaylists.length} Playlists
            </span>
          </div>

          <div className="playlist-grid">
            {filteredSharedPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                className="playlist-card"
                onClick={() => alert('Shared playlist demo')}
              >
                <div className="playlist-artwork">
                  <img src={playlist.cover} alt={playlist.name} />
                  <button
                    type="button"
                    className="playlist-play-btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </div>
                <div className="playlist-info">
                  <h3>{playlist.name}</h3>
                  <div className="playlist-meta">
                    <span>
                      {playlist.songCount} songs • {playlist.meta}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Modal */}
      {showModal && currentPlaylist && (
        <div
          className="playlist-modal active"
          onClick={(e) =>
            e.target.className.includes('playlist-modal') && closeModal()
          }
        >
          <div className="playlist-modal-content">
            <div className="playlist-modal-header">
              <button
                type="button"
                className="modal-close-btn"
                onClick={closeModal}
              >
                ✕
              </button>
              <div className="playlist-modal-cover">
                <img
                  src={currentPlaylist.cover || '/images/tuneflow.svg'}
                  alt={currentPlaylist.name}
                  onError={(e) => {
                    e.currentTarget.src = '/images/tuneflow.svg';
                  }}
                />
              </div>
              <div className="playlist-modal-info">
                <h2>{currentPlaylist.name}</h2>
                <p>{currentPlaylist.description || 'No description'}</p>
                <div className="playlist-modal-meta">
                  <span>{currentPlaylist.songs?.length || 0} songs</span>
                </div>
                <div className="playlist-modal-controls">
                  {isPlaying ? (
                    <button
                      type="button"
                      className="modal-control-btn"
                      onClick={pauseAudio}
                      title="Pause"
                    >
                      Ⅱ
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="modal-control-btn"
                      onClick={resumeAudio}
                      title="Play"
                    >
                      ▶
                    </button>
                  )}
                  <button
                    type="button"
                    className="modal-control-btn modal-stop-btn"
                    onClick={stopAudio}
                    title="Stop"
                  >
                    ■
                  </button>
                </div>
              </div>
            </div>

            <div className="playlist-modal-songs">
              {currentPlaylist.songs?.length > 0 ? (
                currentPlaylist.songs.map((song, index) => (
                  <div
                    key={index}
                    className={`modal-song-item ${
                      currentSongIndex === index ? 'playing' : ''
                    }`}
                    onClick={() => playSong(index)}
                  >
                    <div className="modal-song-number">{index + 1}</div>
                    <div className="modal-song-info">
                      <div className="modal-song-title">{song.title}</div>
                      <div className="modal-song-artist">
                        {song.artist || 'Unknown Artist'}
                      </div>
                    </div>
                    <button type="button" className="modal-song-play-btn">
                      ▶
                    </button>
                  </div>
                ))
              ) : (
                <p className="muted">No songs in this playlist yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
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