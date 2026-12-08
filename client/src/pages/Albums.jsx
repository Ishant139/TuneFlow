import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Albums.css';

function Albums() {
  const [logoSrc] = useState('/images/tuneflow.svg');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [currentAlbum, setCurrentAlbum] = useState(null);
  const [currentSongs, setCurrentSongs] = useState([]);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [likedSongs, setLikedSongs] = useState([]);
  const [showPlayer, setShowPlayer] = useState(false);

  const audioRef = useRef(null);

  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
  }

  // Songs
  const albumDatabase = {
    'Punjabi Hits': {
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      songs: [
        {
          title: 'Heer',
          artist: 'Ishant Poonia',
          artwork: '/images/tuneflow.svg',
          src: '/audio/heer.mp3'
        },
        {
          title: 'Supna',
          artist: 'Ishant Poonia',
          artwork: '/images/tuneflow.svg',
          src: '/audio/supna.mp3'
        },
        {
          title: 'Message',
          artist: 'Ishant Poonia',
          artwork: '/images/tuneflow.svg',
          src: '/audio/message.mp3'
        }
      ]
    }
  };

  // Album list
  const albums = [
    {
      name: 'Punjabi Hits',
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      section: 'popular'
    },
    {
      name: 'Punjabi Hits',
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      section: 'punjabi'
    }
  ];

  // Load saved likes
  useEffect(() => {
    try {
      const liked = JSON.parse(
        localStorage.getItem('tuneflow_liked_songs') || '[]'
      );
      setLikedSongs(Array.isArray(liked) ? liked : []);
    } catch {
      setLikedSongs([]);
    }
  }, []);

  // Audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleEnded = () => {
      setCurrentSongIndex((previousIndex) => {
        const nextIndex = (previousIndex + 1) % currentSongs.length;
        const nextSong = currentSongs[nextIndex];

        if (nextSong) {
          audio.src = nextSong.src;
          audio.load();
          audio.play().catch((error) => {
            console.error('Audio playback failed:', error);
          });
        }

        return nextIndex;
      });
    };

    const handleError = () => {
      setIsPlaying(false);
      console.error('Unable to load audio file:', audio.src);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [currentSongs]);

  // Play song
  const playSong = async (index, songs = currentSongs) => {
    if (!songs.length || index < 0 || index >= songs.length) return;

    const song = songs[index];
    const audio = audioRef.current;

    if (!audio) return;

    setCurrentSongs(songs);
    setCurrentSongIndex(index);
    setCurrentTime(0);
    setDuration(0);
    setShowPlayer(true);

    audio.src = song.src;
    audio.load();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      setIsPlaying(false);
      console.error('Audio playback failed:', error);
    }
  };

  // Open album
  const handleAlbumClick = (albumName) => {
    const albumData = albumDatabase[albumName];

    if (!albumData) {
      alert(`Album "${albumName}" is not available yet.`);
      return;
    }

    setCurrentAlbum(albumName);
    setCurrentSongs(albumData.songs);
    setCurrentSongIndex(0);
    setShowModal(true);

    playSong(0, albumData.songs);
  };

  // Play or pause
  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('Audio playback failed:', error);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  // Next song
  const playNext = () => {
    if (!currentSongs.length) return;
    const nextIndex = (currentSongIndex + 1) % currentSongs.length;
    playSong(nextIndex);
  };

  // Previous song
  const playPrev = () => {
    if (!currentSongs.length) return;
    const prevIndex =
      currentSongIndex === 0 ? currentSongs.length - 1 : currentSongIndex - 1;
    playSong(prevIndex);
  };

  // Seek
  const handleSeek = (event) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Number(event.target.value);
    setCurrentTime(audio.currentTime);
  };

  // Like or unlike
  const handleLike = () => {
    if (!currentSongs.length) return;

    const song = currentSongs[currentSongIndex];
    const exists = likedSongs.some(
      (item) => item.title === song.title && item.artist === song.artist
    );

    const updatedLikes = exists
      ? likedSongs.filter(
          (item) => !(item.title === song.title && item.artist === song.artist)
        )
      : [...likedSongs, song];

    setLikedSongs(updatedLikes);
    localStorage.setItem('tuneflow_liked_songs', JSON.stringify(updatedLikes));
  };

  // Stop player
  const handleStop = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;

    setIsPlaying(false);
    setCurrentTime(0);
    setShowPlayer(false);
  };

  // Format time
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  // Check liked song
  const isLiked = (song) => {
    if (!song) return false;
    return likedSongs.some(
      (item) => item.title === song.title && item.artist === song.artist
    );
  };

  // Filter albums
  const filterAlbums = (section) =>
    albums.filter(
      (album) =>
        album.section === section &&
        `${album.name} ${album.artist}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
    );

  const popularAlbums = filterAlbums('popular');
  const punjabiAlbums = filterAlbums('punjabi');
  const hindiAlbums = filterAlbums('hindi');
  const englishAlbums = filterAlbums('english');
  const recommendedAlbums = filterAlbums('recommended');

  // Render album section
  const renderAlbumSection = (title, sectionAlbums, sectionName) => (
    <section className="section" key={sectionName}>
      <h2>{title}</h2>

      <div className="album-grid">
        {sectionAlbums.map((album, index) => (
          <article
            key={`${sectionName}-${index}`}
            className={`album-card ${
              currentAlbum === album.name ? 'playing' : ''
            }`}
            onClick={() => handleAlbumClick(album.name)}
          >
            <div className="cover">
              <img
                src={album.cover}
                alt={album.name}
                onError={(event) => {
                  event.currentTarget.src = '/images/tuneflow.svg';
                }}
              />

              <div className="play-overlay">
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path fill="#fff" d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>

            <strong>{album.name}</strong>
            <div className="muted">{album.artist}</div>
          </article>
        ))}

        {sectionAlbums.length === 0 && (
          <p className="muted">No albums found.</p>
        )}
      </div>
    </section>
  );

  return (
    <div className="albums-page">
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
                <label className="chip">
                  <Link to="/songs">Songs</Link>
                </label>

                <label className="chip" data-active="true">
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
            <Link to="/login" className="auth-link">Login</Link>
            <Link to="/login" className="auth-link">Register</Link>
          </nav>
        </div>
      </header>

      {/* Albums */}
      <main className="container stack-32">
        {renderAlbumSection('🔥 Popular Albums', popularAlbums, 'popular')}
        {renderAlbumSection('🎵 Punjabi Albums', punjabiAlbums, 'punjabi')}
        {renderAlbumSection('🎼 Hindi Albums', hindiAlbums, 'hindi')}
        {renderAlbumSection('🎸 English Albums', englishAlbums, 'english')}
        {renderAlbumSection(
          'You may also like...',
          recommendedAlbums,
          'recommended'
        )}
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

          <div className="social">
            <a href="#twitter" aria-label="Twitter">Twitter</a>
            <a href="#instagram" aria-label="Instagram">Instagram</a>
            <a href="#youtube" aria-label="YouTube">YouTube</a>
          </div>
        </div>
      </footer>

      {/* Album Modal */}
      {showModal && (
        <div className="album-modal" onClick={() => setShowModal(false)}>
          <div
            className="album-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="album-modal-header">
              <h2>{currentAlbum}</h2>

              <button
                className="close-modal-btn"
                type="button"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="album-songs-list">
              {currentSongs.map((song, index) => (
                <div
                  key={`${song.title}-${index}`}
                  className={`album-song-item ${
                    index === currentSongIndex ? 'playing' : ''
                  }`}
                  onClick={() => playSong(index)}
                >
                  <div className="album-song-number">{index + 1}</div>

                  <div className="album-song-info">
                    <p className="album-song-title">{song.title}</p>
                    <p className="album-song-artist">{song.artist}</p>
                  </div>

                  <button
                    className="album-song-play-btn"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      playSong(index);
                    }}
                  >
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Player */}
      {showPlayer && currentSongs.length > 0 && (
        <div className="bottom-player active">
          <div className="player-left">
            <img
              src={
                currentSongs[currentSongIndex]?.artwork || '/images/tuneflow.svg'
              }
              alt="Now Playing"
              className="player-artwork"
              onError={(event) => {
                event.currentTarget.src = '/images/tuneflow.svg';
              }}
            />

            <div className="player-track-info">
              <div className="player-title">
                {currentSongs[currentSongIndex]?.title}
              </div>

              <div className="player-artist">
                {currentSongs[currentSongIndex]?.artist}
              </div>
            </div>
          </div>

          <div className="player-center">
            <div className="player-controls">
              <button className="control-btn" type="button" onClick={playPrev}>
                ⏮
              </button>

              <button
                className="control-btn control-btn-main"
                type="button"
                onClick={handlePlayPause}
              >
                {isPlaying ? 'Ⅱ' : '▶'}
              </button>

              <button className="control-btn" type="button" onClick={playNext}>
                ⏭
              </button>
            </div>

            <div className="player-progress">
              <span className="time">{formatTime(currentTime)}</span>

              <input
                type="range"
                className="progress-slider"
                min="0"
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={handleSeek}
              />

              <span className="time">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="player-right">
            <button
              className="player-action-btn"
              type="button"
              onClick={handleLike}
              title="Like song"
              style={{
                color: isLiked(currentSongs[currentSongIndex])
                  ? '#ff4d6d'
                  : '#f5f5f5'
              }}
            >
              {isLiked(currentSongs[currentSongIndex]) ? '♥' : '♡'}
            </button>

            <button
              className="player-action-btn"
              type="button"
              onClick={handleStop}
              title="Stop player"
            >
              ■
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Albums;