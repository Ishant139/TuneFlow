import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Library.css';

export default function Library() {
  const navigate = useNavigate();

  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');

  const [statistics, setStatistics] = useState({
    songs: 0,
    albums: 1,
    playlists: 0,
    artists: 1
  });

  const [recentPlaylists, setRecentPlaylists] = useState([]);
  const [likedSongs, setLikedSongs] = useState([]);

  const recentAlbums = [
    {
      id: 1,
      title: 'Punjabi Hits',
      artist: 'Ishant Poonia',
      year: '2026',
      artwork: '/images/tuneflow.svg'
    }
  ];

  const downloads = [
    {
      id: 1,
      title: 'Heer',
      artist: 'Ishant Poonia',
      info: 'MP3 Audio',
      size: 'Available',
      artwork: '/images/tuneflow.svg'
    },
    {
      id: 2,
      title: 'Supna',
      artist: 'Ishant Poonia',
      info: 'MP3 Audio',
      size: 'Available',
      artwork: '/images/tuneflow.svg'
    },
    {
      id: 3,
      title: 'Message',
      artist: 'Ishant Poonia',
      info: 'MP3 Audio',
      size: 'Available',
      artwork: '/images/tuneflow.svg'
    }
  ];

  useEffect(() => {
    loadLibraryData();
  }, []);

  const loadLibraryData = () => {
    let storedLikedSongs = [];
    let userPlaylists = [];

    try {
      storedLikedSongs = JSON.parse(
        localStorage.getItem('tuneflow_liked_songs') || '[]'
      );

      userPlaylists = JSON.parse(
        localStorage.getItem('tuneflow_playlists') || '[]'
      );

      if (!Array.isArray(storedLikedSongs)) storedLikedSongs = [];
      if (!Array.isArray(userPlaylists)) userPlaylists = [];
    } catch (error) {
      console.error('Unable to load library data:', error);
    }

    setLikedSongs(storedLikedSongs);

    setRecentPlaylists(
      userPlaylists.slice(0, 4).map((playlist, index) => ({
        id: playlist.id || index,
        name: playlist.name || 'My Playlist',
        cover: playlist.cover || '/images/tuneflow.svg',
        songCount: Array.isArray(playlist.songs) ? playlist.songs.length : 0,
        duration: calculatePlaylistDuration(
          Array.isArray(playlist.songs) ? playlist.songs : []
        )
      }))
    );

    setStatistics({
      songs: storedLikedSongs.length,
      albums: 1,
      playlists: userPlaylists.length,
      artists: storedLikedSongs.length > 0 ? 1 : 0
    });
  };

  const calculatePlaylistDuration = (songs) => {
    if (!songs || songs.length === 0) return '';

    const totalMinutes = songs.length * 3;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Recently liked';

    const diff = Date.now() - timestamp;
    if (diff < 0) return 'Recently liked';

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return days === 1 ? '1 day ago' : `${days} days ago`;
    if (hours > 0) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    if (minutes > 0) return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;

    return 'Just now';
  };

  const matchesSearch = (value) =>
    value.toLowerCase().includes(searchQuery.toLowerCase());

  const filteredPlaylists = recentPlaylists.filter((playlist) =>
    matchesSearch(playlist.name)
  );

  const filteredLikedSongs = likedSongs.filter((song) =>
    matchesSearch(`${song.title} ${song.artist}`)
  );

  const filteredAlbums = recentAlbums.filter((album) =>
    matchesSearch(`${album.title} ${album.artist}`)
  );

  const filteredDownloads = downloads.filter((download) =>
    matchesSearch(`${download.title} ${download.artist}`)
  );

  const openPlaylist = () => {
    navigate('/playlist');
  };

  const openLikedSongs = () => {
    navigate('/liked');
  };

  return (
    <div className="library-page">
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
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                id="q"
                name="q"
                placeholder="Search songs, artists, albums..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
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

                <label className="chip" data-active="true">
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
            <Link to="/login" className="auth-link">Login</Link>
            <Link to="/login" className="auth-link">Register</Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container stack-32">
        {/* Library Hero */}
        <section className="library-hero">
          <h1>Your Music Library</h1>

          <p>
            All your favorite songs, albums, playlists, and artists in one
            place. Discover your music journey and create new memories.
          </p>

          {/* Statistics */}
          <div className="library-stats">
            <div className="stat-card">
              <div className="stat-number">{statistics.songs}</div>
              <div className="stat-label">
                {statistics.songs === 1 ? 'Song' : 'Songs'}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-number">{statistics.albums}</div>
              <div className="stat-label">Albums</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">{statistics.playlists}</div>
              <div className="stat-label">
                {statistics.playlists === 1 ? 'Playlist' : 'Playlists'}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-number">{statistics.artists}</div>
              <div className="stat-label">Artists</div>
            </div>
          </div>
        </section>

        {/* Recently Created Playlists */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">Recently Created Playlists</h2>

            <Link to="/playlist" className="view-all-btn">
              View All
            </Link>
          </div>

          <div className="playlist-grid">
            {filteredPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                className="playlist-card"
                onClick={openPlaylist}
              >
                <div className="playlist-artwork">
                  <img
                    src={playlist.cover}
                    alt={playlist.name}
                    onError={(event) => {
                      event.currentTarget.src = '/images/tuneflow.svg';
                    }}
                  />

                  <button
                    className="playlist-play-btn"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openPlaylist();
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </div>

                <div className="playlist-info">
                  <h3>{playlist.name}</h3>

                  <div className="playlist-meta">
                    {playlist.songCount} songs
                    {playlist.duration ? ` • ${playlist.duration}` : ''}
                  </div>
                </div>
              </div>
            ))}

            {filteredPlaylists.length === 0 && (
              <p className="muted">
                {searchQuery
                  ? 'No matching playlists found.'
                  : 'You have not created any playlists yet.'}
              </p>
            )}
          </div>
        </section>

        {/* Liked Songs */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">Liked Songs</h2>

            <Link to="/liked" className="view-all-btn">
              View All {statistics.songs} Songs
            </Link>
          </div>

          <div className="activity-list">
            {filteredLikedSongs.slice(0, 4).map((song, index) => (
              <div
                key={song.id || `${song.title}-${index}`}
                className="activity-item"
                onClick={openLikedSongs}
              >
                <div className="activity-artwork">
                  <img
                    src={song.artwork || song.image || '/images/tuneflow.svg'}
                    alt={song.title}
                    onError={(event) => {
                      event.currentTarget.src = '/images/tuneflow.svg';
                    }}
                  />
                </div>

                <div className="activity-info">
                  <div className="activity-title">{song.title}</div>
                  <div className="activity-subtitle">
                    {song.artist || 'Unknown Artist'}
                  </div>
                </div>

                <div className="activity-time">
                  {formatTimeAgo(song.likedAt)}
                </div>
              </div>
            ))}

            {filteredLikedSongs.length === 0 && (
              <p className="muted">
                {searchQuery
                  ? 'No matching liked songs found.'
                  : 'You have not liked any songs yet. Visit the Songs page to like your favorites.'}
              </p>
            )}
          </div>
        </section>

        {/* Recently Played Albums */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">Recently Played Albums</h2>

            <Link to="/albums" className="view-all-btn">
              View All
            </Link>
          </div>

          <div className="playlist-grid">
            {filteredAlbums.map((album) => (
              <div
                key={album.id}
                className="playlist-card"
                onClick={() => navigate('/albums')}
              >
                <div className="playlist-artwork">
                  <img src={album.artwork} alt={album.title} />

                  <button
                    className="playlist-play-btn"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      navigate('/albums');
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </div>

                <div className="playlist-info">
                  <h3>{album.title}</h3>

                  <div className="playlist-meta">
                    {album.artist}
                    {album.year ? ` • ${album.year}` : ''}
                  </div>
                </div>
              </div>
            ))}

            {filteredAlbums.length === 0 && (
              <p className="muted">No albums found.</p>
            )}
          </div>
        </section>

        {/* Available Music Files */}
        <section className="library-section">
          <div className="section-header">
            <h2 className="section-title">Your Music</h2>

            <Link to="/songs" className="view-all-btn">
              Browse Songs
            </Link>
          </div>

          <div className="activity-list">
            {filteredDownloads.map((download) => (
              <div
                key={download.id}
                className="activity-item"
                onClick={() => navigate('/songs')}
              >
                <div className="activity-artwork">
                  <img src={download.artwork} alt={download.title} />
                </div>

                <div className="activity-info">
                  <div className="activity-title">{download.title}</div>

                  <div className="activity-subtitle">
                    {download.artist} • {download.info}
                  </div>
                </div>

                <div className="activity-time">{download.size}</div>
              </div>
            ))}

            {filteredDownloads.length === 0 && (
              <p className="muted">No matching songs found.</p>
            )}
          </div>
        </section>
      </main>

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