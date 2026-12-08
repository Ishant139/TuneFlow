TuneFlow 🎵

TuneFlow is a full-stack music streaming web application built with React and Node.js. It features a unified dark-themed interface, an interactive persistent audio player, custom playlist management, liked songs tracking, and RESTful backend APIs.



✨ Features

- **Unified Dark UI:** Consistent dark-mode experience across Home, Songs, Albums, Library, Playlists, Liked Songs, and Authentication pages.
- **Persistent Audio Player:** Play, pause, skip tracks, shuffle, and scrub through audio with real-time progress tracking.
- **Music Library & Discovery:** Browse tracks, filter by language/category, and search across songs, artists, and albums in real time.
- **Custom Playlist Management:** Create, view, play, and delete custom playlists alongside curated and shared collections.
- **Liked Songs:** Save favorite tracks and filter between all liked songs and recently liked tracks.
- **User Authentication:** User registration and login flows backed by JWT/middleware authentication.



🛠️ Tech Stack

- **Frontend:** React, React Router DOM, Vite, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Authentication:** JSON Web Tokens (JWT) & Environment Configuration (`dotenv`)



📁 Project Structure

```text
my-react-app/
├── client/                 # React + Vite frontend
│   ├── public/
│   │   ├── audio/          # Audio track files (.mp3)
│   │   └── images/         # Logos and cover artwork
│   └── src/
│       └── pages/          # Home, Songs, Albums, Library, Playlist, Create, Liked, Login
├── server/                 # Node.js + Express backend
│   ├── config/             # Database connection (db.js)
│   ├── controllers/        # Route handlers (auth, songs, playlists, likes)
│   ├── middleware/         # Auth protection middleware
│   ├── models/             # Mongoose schemas (User, Song, Playlist)
│   ├── routes/             # API endpoints
│   ├── .env.example        # Environment variable template
│   └── server.js           # Express server entry point
├── .gitignore
└── README.md