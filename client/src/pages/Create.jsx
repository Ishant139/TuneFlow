import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Create.css';

export default function Create() {
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [selectedSongs, setSelectedSongs] = useState([]);
  const [songSearchQuery, setSongSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [invitedFriends, setInvitedFriends] = useState([]);

  // Available MP3 songs
  const availableSongs = [
    {
      id: 1,
      title: 'Heer',
      artist: 'Jassa Dhillon',
      album: 'Punjabi Hits',
      audio: '/audio/heer.mp3',
      artwork: '/images/tuneflow.svg'
    },
    {
      id: 2,
      title: 'Supna',
      artist: 'Unknown Artist',
      album: 'Punjabi Hits',
      audio: '/audio/supna.mp3',
      artwork: '/images/tuneflow.svg'
    },
    {
      id: 3,
      title: 'Message',
      artist: 'Demo Artist',
      album: 'Punjabi Hits',
      audio: '/audio/message.mp3',
      artwork: '/images/tuneflow.svg'
    }
  ];

  // Demo friends
  const friends = [
    { id: 1, name: 'Sarah Johnson', username: '@sarahj', avatar: 'SJ' },
    { id: 2, name: 'Mike Chen', username: '@mikechen', avatar: 'MC' },
    { id: 3, name: 'Emma Davis', username: '@emmad', avatar: 'ED' },
    { id: 4, name: 'Alex Rivera', username: '@alexr', avatar: 'AR' }
  ];

  // Search songs
  useEffect(() => {
    const query = songSearchQuery.trim().toLowerCase();

    if (!query) {
      setSearchResults([]);
      return;
    }

    const filtered = availableSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.album.toLowerCase().includes(query)
    );

    setSearchResults(filtered);
  }, [songSearchQuery]);

  // Upload cover image
  const handleCoverChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setCoverImage(file);

    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result);
    reader.onerror = () => alert('Unable to read the selected image.');
    reader.readAsDataURL(file);
  };

  // Add song
  const addSong = (song) => {
    setSelectedSongs((previousSongs) => {
      if (previousSongs.some((item) => item.id === song.id)) {
        return previousSongs;
      }
      return [...previousSongs, song];
    });

    setSongSearchQuery('');
    setSearchResults([]);
  };

  // Remove song
  const removeSong = (songId) => {
    setSelectedSongs((previousSongs) =>
      previousSongs.filter((song) => song.id !== songId)
    );
  };

  // Invite friends
  const toggleFriendInvite = (friendId) => {
    setInvitedFriends((previousFriends) =>
      previousFriends.includes(friendId)
        ? previousFriends.filter((id) => id !== friendId)
        : [...previousFriends, friendId]
    );
  };

  // Read existing playlists
  const getExistingPlaylists = () => {
    try {
      const playlists = JSON.parse(
        localStorage.getItem('tuneflow_playlists') || '[]'
      );
      return Array.isArray(playlists) ? playlists : [];
    } catch {
      return [];
    }
  };

  // Create playlist
  const handleCreatePlaylist = () => {
    if (!playlistName.trim()) {
      alert('Please enter a playlist name!');
      return;
    }

    if (selectedSongs.length === 0) {
      alert('Please add at least one song to your playlist!');
      return;
    }

    const existingPlaylists = getExistingPlaylists();

    const newPlaylist = {
      id: Date.now(),
      name: playlistName.trim(),
      description: playlistDescription.trim(),
      cover: coverPreview || '/images/tuneflow.svg',
      songs: selectedSongs,
      invitedFriends,
      createdAt: new Date().toISOString(),
      isCustom: true
    };

    try {
      existingPlaylists.push(newPlaylist);
      localStorage.setItem(
        'tuneflow_playlists',
        JSON.stringify(existingPlaylists)
      );
      localStorage.removeItem('catifyy_playlists');

      alert(`Playlist "${playlistName}" created successfully!`);
      resetForm();
    } catch (error) {
      console.error('Playlist save error:', error);
      alert('Unable to save playlist. Your browser storage may be full.');
    }
  };

  // Reset form
  const resetForm = () => {
    setPlaylistName('');
    setPlaylistDescription('');
    setCoverImage(null);
    setCoverPreview(null);
    setSelectedSongs([]);
    setSongSearchQuery('');
    setSearchResults([]);
    setInvitedFriends([]);
  };

  // Cancel
  const handleCancel = () => {
    const shouldCancel = window.confirm(
      'Are you sure you want to cancel? All changes will be lost.'
    );
    if (shouldCancel) resetForm();
  };

  return (
    <div className="create-page">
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
                <label className="chip"><Link to="/songs">Songs</Link></label>
                <label className="chip"><Link to="/albums">Albums</Link></label>
                <label className="chip"><Link to="/library">Library</Link></label>
                <label className="chip"><Link to="/playlist">Playlist</Link></label>
                <label className="chip"><Link to="/liked">Liked</Link></label>
              </div>
            </div>
          </div>

          <nav className="nav-links">
            <Link to="/login" className="auth-link">Login</Link>
            <Link to="/login" className="auth-link">Register</Link>
          </nav>
        </div>
      </header>

      <main className="container stack-32">
        {/* Hero */}
        <section className="create-hero">
          <h1>Create Your Playlist</h1>

          <p>
            Build your perfect collection of songs. Add tracks, customize the
            cover, and share with friends!
          </p>

          <div className="create-options">
            <button
              className="create-btn create-btn-primary"
              type="button"
              onClick={resetForm}
            >
              + New Playlist
            </button>

            <button
              className="create-btn"
              type="button"
              onClick={() => alert('AI-Generated Mix is coming soon!')}
            >
              AI-Generated Mix
            </button>

            <button
              className="create-btn create-btn-accent"
              type="button"
              onClick={() => {
                try {
                  const liked = JSON.parse(
                    localStorage.getItem('tuneflow_liked_songs') || '[]'
                  );

                  if (Array.isArray(liked) && liked.length > 0) {
                    setSelectedSongs(
                      liked.map((song, index) => ({
                        ...song,
                        id: song.id || Date.now() + index
                      }))
                    );
                  } else {
                    alert('You have not liked any songs yet.');
                  }
                } catch {
                  alert('Unable to load your liked songs.');
                }
              }}
            >
              From Your Likes
            </button>
          </div>
        </section>

        {/* Basic Information */}
        <section className="form-section">
          <h2 className="section-title">Basic Information</h2>

          <div className="form-group">
            <label htmlFor="playlist-name" className="form-label">
              Playlist Name *
            </label>

            <input
              type="text"
              id="playlist-name"
              className="form-input"
              placeholder="e.g., My Awesome Mix"
              value={playlistName}
              onChange={(event) => setPlaylistName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="playlist-desc" className="form-label">
              Description (Optional)
            </label>

            <textarea
              id="playlist-desc"
              className="form-input form-textarea"
              placeholder="Tell us about your playlist..."
              value={playlistDescription}
              onChange={(event) => setPlaylistDescription(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cover Photo (Optional)</label>

            <label htmlFor="cover-upload" className="cover-upload">
              <input
                type="file"
                id="cover-upload"
                accept="image/*"
                onChange={handleCoverChange}
              />

              <div className="cover-preview">
                <img
                  src={coverPreview || '/images/tuneflow.svg'}
                  alt="Playlist cover preview"
                />
              </div>

              <p className="upload-hint">Click to upload cover image</p>
            </label>
          </div>
        </section>

        {/* Add Songs */}
        <section className="form-section">
          <h2 className="section-title">Add Songs</h2>

          <div className="form-group">
            <label htmlFor="song-search" className="form-label">
              Search Songs
            </label>

            <input
              type="text"
              id="song-search"
              className="form-input"
              placeholder="Search Heer, Supna, Message..."
              value={songSearchQuery}
              onChange={(event) => setSongSearchQuery(event.target.value)}
            />

            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((song) => (
                  <div key={song.id} className="search-item">
                    <img
                      src={song.artwork}
                      alt={song.title}
                      onError={(event) => {
                        event.currentTarget.src = '/images/tuneflow.svg';
                      }}
                    />

                    <div className="search-item-info">
                      <h4>{song.title}</h4>
                      <p>
                        {song.artist} • {song.album}
                      </p>
                    </div>

                    <button
                      className="add-btn"
                      type="button"
                      onClick={() => addSong(song)}
                    >
                      +
                    </button>
                  </div>
                ))}
              </div>
            )}

            {songSearchQuery.trim() && searchResults.length === 0 && (
              <p className="muted-text">No songs found.</p>
            )}
          </div>

          {selectedSongs.length > 0 && (
            <div className="selected-items">
              <h3 className="selected-heading">
                Selected Songs ({selectedSongs.length})
              </h3>

              {selectedSongs.map((song) => (
                <div key={song.id} className="selected-item">
                  <img
                    src={song.artwork || song.cover || '/images/tuneflow.svg'}
                    alt={song.title}
                    onError={(event) => {
                      event.currentTarget.src = '/images/tuneflow.svg';
                    }}
                  />

                  <div className="selected-item-meta">
                    <div className="selected-item-title">{song.title}</div>
                    <div className="selected-item-artist">{song.artist}</div>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeSong(song.id)}
                    type="button"
                    title="Remove song"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Invite Friends */}
        <section className="form-section">
          <h2 className="section-title">Invite Friends (Optional)</h2>

          <div>
            {friends.map((friend) => (
              <div key={friend.id} className="friend-item">
                <div className="friend-avatar">{friend.avatar}</div>

                <div className="friend-info">
                  <h4>{friend.name}</h4>
                  <p>{friend.username}</p>
                </div>

                <button
                  className={`invite-btn ${
                    invitedFriends.includes(friend.id) ? 'invited' : ''
                  }`}
                  onClick={() => toggleFriendInvite(friend.id)}
                  type="button"
                >
                  {invitedFriends.includes(friend.id) ? '✓ Invited' : 'Invite'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="action-btn action-btn-primary"
            onClick={handleCreatePlaylist}
            type="button"
          >
            Create Playlist
          </button>

          <button
            className="action-btn action-btn-secondary"
            onClick={handleCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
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