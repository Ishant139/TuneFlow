import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Songs.css';

function Songs() {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [activeCategory, setActiveCategory] = useState('All Languages');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedSongs, setLikedSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);

  const audioRef = useRef(null);

  const allSongs = [
    {
      id: 1,
      title: 'Heer',
      artist: 'Ishant Poonia',
      album: 'Punjabi Hits',
      duration: '--:--',
      artwork: '/images/tuneflow.svg',
      src: '/audio/heer.mp3',
      category: 'Punjabi',
      section: 'recently'
    },
    {
      id: 2,
      title: 'Supna',
      artist: 'Ishant Poonia',
      album: 'Punjabi Hits',
      duration: '--:--',
      artwork: '/images/tuneflow.svg',
      src: '/audio/supna.mp3',
      category: 'Punjabi',
      section: 'popular'
    },
    {
      id: 3,
      title: 'Message',
      artist: 'Ishant Poonia',
      album: 'Punjabi Hits',
      duration: '--:--',
      artwork: '/images/tuneflow.svg',
      src: '/audio/message.mp3',
      category: 'Punjabi',
      section: 'punjabi'
    }
  ];

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);

      setCurrentTrack((previousTrack) => {
        if (!previousTrack) return null;

        const currentIndex = allSongs.findIndex(
          (song) => song.id === previousTrack.id
        );

        const nextSong = allSongs[(currentIndex + 1) % allSongs.length];

        audio.src = nextSong.src;
        audio.load();

        audio.play().catch((error) => {
          console.error('Unable to play next song:', error);
        });

        return nextSong;
      });
    };

    const handleError = () => {
      setIsPlaying(false);
      console.error('Audio could not be loaded:', audio.src);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    try {
      const savedLikes = JSON.parse(
        localStorage.getItem('tuneflow_liked_songs') || '[]'
      );
      if (Array.isArray(savedLikes)) {
        setLikedSongs(savedLikes);
      }
    } catch (error) {
      console.error('Unable to load liked songs:', error);
    }

    setFilteredSongs(allSongs);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    let filtered = [...allSongs];

    if (activeCategory !== 'All Languages') {
      filtered = filtered.filter((song) => song.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      filtered = filtered.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query) ||
          song.album.toLowerCase().includes(query)
      );
    }

    setFilteredSongs(filtered);
  }, [activeCategory, searchQuery]);

  const loadTrack = async (song, autoPlay = true) => {
    const audio = audioRef.current;
    if (!audio || !song) return;

    audio.pause();
    audio.src = song.src;
    audio.load();

    setCurrentTrack(song);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);

    if (autoPlay) {
      try {
        await audio.play();
      } catch (error) {
        console.error('Unable to play song:', error);
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = async (song) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentTrack?.id === song.id) {
      if (audio.paused) {
        try {
          await audio.play();
        } catch (error) {
          console.error('Unable to play song:', error);
        }
      } else {
        audio.pause();
      }
    } else {
      await loadTrack(song, true);
    }
  };

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error('Unable to play song:', error);
      }
    } else {
      audio.pause();
    }
  };

  const handleNext = () => {
    if (!currentTrack || filteredSongs.length === 0) return;

    const currentIndex = filteredSongs.findIndex(
      (song) => song.id === currentTrack.id
    );

    const nextIndex =
      currentIndex === -1 ? 0 : (currentIndex + 1) % filteredSongs.length;

    loadTrack(filteredSongs[nextIndex], true);
  };

  const handlePrev = () => {
    if (!currentTrack || filteredSongs.length === 0) return;

    const currentIndex = filteredSongs.findIndex(
      (song) => song.id === currentTrack.id
    );

    const previousIndex =
      currentIndex <= 0 ? filteredSongs.length - 1 : currentIndex - 1;

    loadTrack(filteredSongs[previousIndex], true);
  };

  const handleSeek = (event) => {
    const audio = audioRef.current;
    const value = Number(event.target.value);

    if (!audio || !Number.isFinite(audio.duration)) return;

    audio.currentTime = (value / 100) * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  const handleLike = () => {
    if (!currentTrack) return;

    const alreadyLiked = likedSongs.some(
      (song) => song.id === currentTrack.id
    );

    const updated = alreadyLiked
      ? likedSongs.filter((song) => song.id !== currentTrack.id)
      : [...likedSongs, { ...currentTrack, likedAt: Date.now() }];

    setLikedSongs(updated);
    localStorage.setItem('tuneflow_liked_songs', JSON.stringify(updated));
  };

  const handleRemove = () => {
    const audio = audioRef.current;

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    }

    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    setDuration(0);
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return '0:00';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isLiked = (song) => {
    return likedSongs.some((item) => item.id === song.id);
  };

  const categories = [
    'All Languages',
    'Punjabi',
    'Hindi',
    'English',
    'Haryanvi',
    'Tamil',
    'Telugu',
    'Marathi',
    'Bengali',
    'Gujarati'
  ];

  const recentlyPlayed = filteredSongs.filter(
    (song) => song.section === 'recently'
  );

  const popularSongs = filteredSongs.filter(
    (song) => song.section === 'popular'
  );

  const punjabiSongs = filteredSongs.filter(
    (song) => song.section === 'punjabi'
  );

  const renderSongSection = (heading, songs) =>
    songs.length > 0 && (
      <section className="section">
        <h2>{heading}</h2>

        <div className="song-list">
          {songs.map((song, index) => (
            <div
              key={song.id}
              className={`song-item ${
                currentTrack?.id === song.id ? 'playing' : ''
              }`}
              onClick={() => togglePlay(song)}
            >
              <div className="song-number">{index + 1}</div>

              <div className="song-artwork">
                <img src={song.artwork} alt={song.title} />
              </div>

              <div className="song-info">
                <div className="song-title">{song.title}</div>
                <div className="song-artist">{song.artist}</div>
              </div>

              <div className="song-album">{song.album}</div>
              <div className="song-duration">{song.duration}</div>

              <button
                type="button"
                className="song-play-btn"
                aria-label={`Play ${song.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  togglePlay(song);
                }}
              >
                {currentTrack?.id === song.id && isPlaying ? 'Ⅱ' : '▶'}
              </button>
            </div>
          ))}
        </div>
      </section>
    );

  return (
    <div className="songs-page">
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
                type="text"
                placeholder="Search songs, artists, albums..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </form>

            <div className="filters">
              <div className="filter-group">
                <label className="chip" data-active="true">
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
        <section className="songs-hero">
          <h1>Discover Songs</h1>

          <p>Explore songs from TuneFlow. Find your next favorite track.</p>

          <div className="category-filters">
            {categories.map((category) => (
              <div
                key={category}
                className={`category-chip ${
                  activeCategory === category ? 'active' : ''
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </div>
            ))}
          </div>
        </section>

        {renderSongSection('Recently Played', recentlyPlayed)}
        {renderSongSection('Popular Songs', popularSongs)}
        {renderSongSection('Punjabi Songs', punjabiSongs)}

        {filteredSongs.length === 0 && (
          <div className="empty-state">
            No songs found matching your criteria.
          </div>
        )}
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

      {currentTrack && (
        <div className="bottom-player">
          <div className="bottom-player-inner">
            <div className="bottom-player-info">
              <div className="bottom-player-artwork">
                <img src={currentTrack.artwork} alt={currentTrack.title} />
              </div>

              <div className="bottom-player-text">
                <div className="bottom-player-title">{currentTrack.title}</div>
                <div className="bottom-player-artist">
                  {currentTrack.artist}
                </div>
              </div>
            </div>

            <div className="bottom-player-controls">
              <button
                type="button"
                className="player-control-btn"
                onClick={handlePrev}
              >
                ⏮
              </button>

              <button
                type="button"
                className="player-control-btn player-control-play"
                onClick={handlePlayPause}
              >
                {isPlaying ? 'Ⅱ' : '▶'}
              </button>

              <button
                type="button"
                className="player-control-btn"
                onClick={handleNext}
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
                value={duration ? (currentTime / duration) * 100 : 0}
                onChange={handleSeek}
              />

              <span className="progress-time">{formatTime(duration)}</span>

              <div className="player-actions">
                <button
                  type="button"
                  className={`player-action-btn ${
                    isLiked(currentTrack) ? 'liked' : ''
                  }`}
                  onClick={handleLike}
                  aria-label="Like song"
                >
                  {isLiked(currentTrack) ? '♥' : '♡'}
                </button>

                <button
                  type="button"
                  className="player-action-btn"
                  onClick={handleRemove}
                  aria-label="Close player"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Songs;