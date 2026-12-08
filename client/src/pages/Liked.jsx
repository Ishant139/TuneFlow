import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Liked.css';

export default function Liked() {
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [songs, setSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffleOn, setIsShuffleOn] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playerVisible, setPlayerVisible] = useState(false);

  const audioRef = useRef(null);

  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const getLikedSongs = () => {
    try {
      const tuneflowLiked = JSON.parse(
        localStorage.getItem('tuneflow_liked_songs') || '[]'
      );
      if (Array.isArray(tuneflowLiked) && tuneflowLiked.length > 0) {
        return tuneflowLiked;
      }

      const legacyLiked = JSON.parse(
        localStorage.getItem('catifyy_liked_songs') || '[]'
      );
      return Array.isArray(legacyLiked) ? legacyLiked : [];
    } catch {
      return [];
    }
  };

  const saveLikedSongs = (likedArray) => {
    localStorage.setItem('tuneflow_liked_songs', JSON.stringify(likedArray));
    localStorage.removeItem('catifyy_liked_songs');
  };

  const loadLikedSongs = () => {
    const likedSongs = getLikedSongs();
    likedSongs.sort(
      (a, b) => new Date(b.likedAt || 0) - new Date(a.likedAt || 0)
    );
    setSongs(likedSongs);
  };

  useEffect(() => {
    loadLikedSongs();
    window.addEventListener('focus', loadLikedSongs);
    return () => {
      window.removeEventListener('focus', loadLikedSongs);
      document.body.classList.remove('player-active');
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const displayedSongs = songs.filter((song) => {
    const matchesSearch = `${song.title || ''} ${song.artist || ''} ${song.album || ''}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'recent' && song.likedAt) {
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      return Date.now() - new Date(song.likedAt).getTime() <= sevenDaysMs;
    }

    return true;
  });

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const loadSong = async (index, autoPlay = false) => {
    if (index < 0 || index >= displayedSongs.length) return;

    setCurrentIndex(index);
    const song = displayedSongs[index];
    setPlayerVisible(true);
    document.body.classList.add('player-active');

    const audio = audioRef.current;
    if (!audio) return;

    audio.src = song.src || song.audio || `/audio/${song.title.toLowerCase()}.mp3`;
    audio.load();

    if (autoPlay) {
      try {
        await audio.play();
      } catch (e) {
        console.error('Playback error:', e);
      }
    }
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentIndex < 0 && displayedSongs.length > 0) {
      loadSong(0, true);
      return;
    }

    if (audio.paused) {
      audio.play().catch((e) => console.error('Play error:', e));
    } else {
      audio.pause();
    }
  };

  const nextSong = () => {
    if (displayedSongs.length === 0) return;
    if (isShuffleOn && displayedSongs.length > 1) {
      let randomIndex = currentIndex;
      while (randomIndex === currentIndex) {
        randomIndex = Math.floor(Math.random() * displayedSongs.length);
      }
      loadSong(randomIndex, true);
      return;
    }
    const nextIndex = (currentIndex + 1) % displayedSongs.length;
    loadSong(nextIndex, true);
  };

  const prevSong = () => {
    if (displayedSongs.length === 0) return;
    const prevIndex =
      (currentIndex - 1 + displayedSongs.length) % displayedSongs.length;
    loadSong(prevIndex, true);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        const percent = (audio.currentTime / audio.duration) * 100;
        setProgress(percent);
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => nextSong();
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [currentIndex, displayedSongs, isShuffleOn]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === 'ArrowRight') {
        nextSong();
      } else if (e.code === 'ArrowLeft') {
        prevSong();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, displayedSongs, isPlaying]);

  const handleProgressChange = (e) => {
    const audio = audioRef.current;
    if (audio && audio.duration && Number.isFinite(audio.duration)) {
      audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
    }
  };

  const handleShufflePlay = () => {
    if (displayedSongs.length === 0) return;
    setIsShuffleOn(true);
    const randomIndex = Math.floor(Math.random() * displayedSongs.length);
    loadSong(randomIndex, true);
  };

  const removeSong = (index) => {
    const song = displayedSongs[index];
    if (!song) return;

    if (window.confirm(`Remove "${song.title}" from liked songs?`)) {
      let liked = getLikedSongs();
      liked = liked.filter(
        (s) => !(s.title === song.title && s.artist === song.artist)
      );
      saveLikedSongs(liked);
      loadLikedSongs();

      if (currentIndex === index) {
        if (displayedSongs.length > 1) {
          const newIndex = index >= displayedSongs.length - 1 ? 0 : index;
          loadSong(newIndex, isPlaying);
        } else {
          if (audioRef.current) audioRef.current.pause();
          setCurrentIndex(-1);
          setPlayerVisible(false);
          document.body.classList.remove('player-active');
        }
      }
    }
  };

  const currentSong = displayedSongs[currentIndex] || {
    title: 'Select a song',
    artist: '—',
    artwork: '/images/tuneflow.svg'
  };

  return (
    <div className="liked-page">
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
              onSubmit={(e) => e.preventDefault()}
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
                <label className="chip" data-active="true">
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

      <main className="container stack-32">
        {/* Hero Section */}
        <section className="liked-hero">
          <h1>Liked Songs</h1>
          <p>
            All your favorite tracks in one place. {songs.length}{' '}
            {songs.length === 1 ? 'song' : 'songs'} you've loved and saved
            for easy access.
          </p>

          <div className="liked-controls">
            <button
              type="button"
              className="play-all-btn"
              onClick={() => displayedSongs.length > 0 && loadSong(0, true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path fill="currentColor" d="M8 5v14l11-7z" />
              </svg>
              Play All
            </button>
            <button
              type="button"
              className={`shuffle-btn ${isShuffleOn ? 'active' : ''}`}
              onClick={handleShufflePlay}
            >
              ⇄ Shuffle
            </button>
          </div>
        </section>

        {/* Song List */}
        <section className="song-list">
          <div className="liked-filters">
            <div className="filter-group">
              <button
                type="button"
                className="chip"
                data-active={activeFilter === 'all'}
                onClick={() => setActiveFilter('all')}
              >
                All Songs
              </button>

              <button
                type="button"
                className="chip"
                data-active={activeFilter === 'recent'}
                onClick={() => setActiveFilter('recent')}
              >
                Recently Liked
              </button>
            </div>
          </div>

          {displayedSongs.length === 0 ? (
            <div className="empty-liked">
              <h2>
                {searchQuery
                  ? 'No matching liked songs'
                  : 'No Liked Songs Yet'}
              </h2>
              <p>
                {searchQuery
                  ? 'Try searching for a different title or artist.'
                  : 'Start liking songs to see them here!'}
              </p>
              <Link to="/songs" className="btn btn-primary">
                Browse Songs
              </Link>
            </div>
          ) : (
            displayedSongs.map((song, index) => (
              <div
                key={`${song.title}-${song.artist}-${index}`}
                className={`song-item ${currentIndex === index ? 'playing' : ''}`}
                onClick={() =>
                  currentIndex === index
                    ? togglePlayPause()
                    : loadSong(index, true)
                }
              >
                <div className="song-artwork">
                  <img
                    src={song.artwork || '/images/tuneflow.svg'}
                    alt={song.title}
                    onError={(e) => {
                      e.currentTarget.src = '/images/tuneflow.svg';
                    }}
                  />
                  <button
                    type="button"
                    className="song-play-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      currentIndex === index
                        ? togglePlayPause()
                        : loadSong(index, true);
                    }}
                  >
                    {currentIndex === index && isPlaying ? 'Ⅱ' : '▶'}
                  </button>
                </div>

                <div className="song-info">
                  <div className="song-title">{song.title}</div>
                  <div className="song-artist">{song.artist}</div>
                </div>

                <div className="song-album">{song.album || 'Punjabi Hits'}</div>
                <div className="song-duration">{song.duration || '—'}</div>

                <div className="song-actions">
                  <button
                    type="button"
                    className="action-btn liked"
                    title="Remove from liked"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSong(index);
                    }}
                  >
                    ♥
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      {/* Bottom Player */}
      {playerVisible && (
        <div className="bottom-player">
          <div className="bottom-player-inner">
            <div className="bottom-player-info">
              <div className="bottom-player-artwork">
                <img
                  src={currentSong.artwork || '/images/tuneflow.svg'}
                  alt="Current song"
                  onError={(e) => {
                    e.currentTarget.src = '/images/tuneflow.svg';
                  }}
                />
              </div>
              <div className="bottom-player-text">
                <div className="bottom-player-title">{currentSong.title}</div>
                <div className="bottom-player-artist">{currentSong.artist}</div>
              </div>
            </div>

            <div className="bottom-player-controls">
              <button
                type="button"
                className={`player-control-btn ${isShuffleOn ? 'active' : ''}`}
                title="Shuffle"
                onClick={() => setIsShuffleOn((prev) => !prev)}
              >
                ⇄
              </button>
              <button
                type="button"
                className="player-control-btn"
                onClick={prevSong}
              >
                ⏮
              </button>
              <button
                type="button"
                className="player-control-btn player-control-play"
                onClick={togglePlayPause}
              >
                {isPlaying ? 'Ⅱ' : '▶'}
              </button>
              <button
                type="button"
                className="player-control-btn"
                onClick={nextSong}
              >
                ⏭
              </button>
            </div>

            <div className="bottom-player-progress">
              <span className="progress-time">{formatTime(currentTime)}</span>
              <input
                type="range"
                className="progress-slider"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
              />
              <span className="progress-time">{formatTime(duration)}</span>

              <div className="player-actions">
                <button
                  type="button"
                  className="player-action-btn"
                  title="Remove from liked"
                  onClick={() => currentIndex >= 0 && removeSong(currentIndex)}
                >
                  ✕
                </button>
              </div>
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