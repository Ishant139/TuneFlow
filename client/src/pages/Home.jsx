import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const tracks = [
    {
      title: 'Heer',
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      src: '/audio/heer.mp3',
      type: 'card'
    },
    {
      title: 'Supna',
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      src: '/audio/supna.mp3',
      type: 'card'
    },
    {
      title: 'Message',
      artist: 'Ishant Poonia',
      cover: '/images/tuneflow.svg',
      src: '/audio/message.mp3',
      type: 'card'
    }
  ];

  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [albumCover, setAlbumCover] = useState('/images/tuneflow.svg');

  const audioRef = useRef(null);
  const currentSong = tracks[currentTrack];

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return '0:00';
    seconds = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
  };

  const loadTrack = async (index, autoPlay = false) => {
    const newIndex = (index + tracks.length) % tracks.length;
    const audio = audioRef.current;

    setCurrentTrack(newIndex);
    setAlbumCover(tracks[newIndex].cover);
    setCurrentTime(0);
    setDuration(0);

    if (!audio) return;

    audio.pause();
    audio.src = tracks[newIndex].src;
    audio.load();

    if (autoPlay) {
      try {
        await audio.play();
      } catch (error) {
        console.error('Unable to play audio:', error);
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error('Unable to play audio:', error);
      }
    } else {
      audio.pause();
    }
  };

  const nextTrack = () => {
    loadTrack(currentTrack + 1, true);
  };

  const prevTrack = () => {
    loadTrack(currentTrack - 1, true);
  };

  const handleSeek = (event) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;

    const value = Number(event.target.value);
    audio.currentTime = (value / 100) * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  const handleCardClick = (index) => {
    loadTrack(index, true);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const searchValue = event.target.q.value.trim();

    if (searchValue) {
      const foundIndex = tracks.findIndex((track) =>
        `${track.title} ${track.artist}`
          .toLowerCase()
          .includes(searchValue.toLowerCase())
      );

      if (foundIndex !== -1) {
        loadTrack(foundIndex, true);
      } else {
        alert('No matching song found.');
      }
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => nextTrack();

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrack]);

  useEffect(() => {
    loadTrack(0, false);

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const progress = duration
    ? Math.min(100, Math.round((currentTime / duration) * 100))
    : 0;

  return (
    <div className="home-page">
      <audio ref={audioRef} preload="metadata" />

      <header className="nav">
        <div className="container nav-inner">
          <div className="brand">
            <Link to="/">
              <img
                id="logo-img"
                src="/images/tuneflow.svg"
                height="56"
                width="56"
                alt="TuneFlow Logo"
              />
            </Link>
          </div>

          <div className="search-wrap">
            <form className="search" onSubmit={handleSearchSubmit}>
              <input
                id="q"
                name="q"
                placeholder="Search songs, artists, albums..."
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
        <section className="hero">
          <div className="player neu">
            <div className="player-main">
              <div className="album">
                <img src={albumCover} alt="Album art" />
              </div>

              <div className="title">{currentSong.title}</div>
              <div className="subtitle">{currentSong.artist}</div>

              <div className="controls">
                <button className="icon-btn" type="button" onClick={prevTrack}>
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M6 6h2v12H6zM20 6v12L9 12z" />
                  </svg>
                </button>

                <button className="play" type="button" onClick={togglePlay}>
                  {isPlaying ? (
                    <svg width="18" height="18" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M6 6h2v12H6zM16 6h2v12h-2z" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <button className="icon-btn" type="button" onClick={nextTrack}>
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M16 6h2v12h-2zM4 6v12l11-6z" />
                  </svg>
                </button>
              </div>

              <div className="progress-wrap">
                <div className="time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={handleSeek}
                />
              </div>
            </div>
          </div>

          <aside className="stack-24">
            <div className="section neu" style={{ padding: '20px' }}>
              <h2>Playing Now</h2>

              <div className="list">
                {tracks.map((track, index) => (
                  <div
                    key={track.title}
                    className={`row ${
                      currentTrack === index && isPlaying ? 'playing' : ''
                    }`}
                    onClick={() => handleCardClick(index)}
                  >
                    <div className="thumb">
                      <img src={track.cover} alt="Artwork thumbnail" />
                    </div>

                    <div className="meta">
                      <div>{track.title}</div>
                      <small>{track.artist}</small>
                    </div>

                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Play"
                      onClick={(event) => {
                        event.stopPropagation();

                        if (currentTrack === index) {
                          togglePlay();
                        } else {
                          handleCardClick(index);
                        }
                      }}
                    >
                      {currentTrack === index && isPlaying ? 'Ⅱ' : '▶'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="section cta">
              <h2>Create your perfect playlist</h2>
              <p className="muted">
                Collect favorites, reorder tracks, and share with friends.
              </p>

              <Link className="btn btn-primary" to="/create">
                + Create Playlist
              </Link>
            </div>
          </aside>
        </section>

        <section className="section">
          <h2>Trending Songs</h2>

          <div className="scroll-row">
            {tracks.map((track, index) => (
              <article
                key={track.title}
                className={`card ${
                  currentTrack === index && isPlaying ? 'playing' : ''
                }`}
                onClick={() => handleCardClick(index)}
              >
                <div className="cover">
                  <img src={track.cover} alt="Song cover" />
                </div>

                <div style={{ marginTop: '10px' }}>
                  <strong>{track.title}</strong>
                  <br />
                  <span className="muted">{track.artist}</span>
                </div>

                <div className="play-overlay">▶</div>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Top Artists</h2>

          <div className="grid">
            {['Ishant Poonia', 'Karan Aujla', 'Arijit Singh', 'Lata Mangeshkar'].map(
              (artist) => (
                <article className="artist" key={artist}>
                  <div className="avatar">
                    <img src="/images/tuneflow.svg" alt="Artist portrait" />
                  </div>
                  <strong>{artist}</strong>
                </article>
              )
            )}
          </div>
        </section>

        <section className="section">
          <h2>Albums Collection</h2>

          <div className="grid">
            {tracks.map((track, index) => (
              <article
                key={track.title}
                className={`album-card ${
                  currentTrack === index && isPlaying ? 'playing' : ''
                }`}
                onClick={() => handleCardClick(index)}
              >
                <div className="cover">
                  <img src={track.cover} alt="Album cover" />
                </div>

                <div style={{ marginTop: '8px' }}>
                  <strong>{track.title}</strong>
                  <br />
                  <span className="muted">{track.artist}</span>
                </div>

                <div style={{ marginTop: '10px' }}>
                  <button
                    className="btn"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleCardClick(index);
                    }}
                  >
                    ▶ Play
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Your Library</h2>

          <div className="list">
            <div className="row">
              <div className="thumb">
                <img src="/images/tuneflow.svg" alt="Saved album cover" />
              </div>

              <div className="meta">
                <div>Recently Played Mix</div>
                <small>3 songs • TuneFlow</small>
              </div>

              <Link className="btn" to="/library">Open</Link>
            </div>

            <div className="row">
              <div className="thumb">
                <img src="/images/tuneflow.svg" alt="Saved album cover" />
              </div>

              <div className="meta">
                <div>Saved Albums</div>
                <small>View your collection</small>
              </div>

              <Link className="btn" to="/albums">View</Link>
            </div>
          </div>
        </section>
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
};

export default Home;