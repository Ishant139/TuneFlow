CATIFYY BACKEND SETUP

1. Copy .env.example to .env and enter your MongoDB Atlas connection string and a long random JWT_SECRET.
2. Open a terminal in the server folder.
3. Run: npm.cmd install
4. Run: npm.cmd run dev
5. Test: http://localhost:5000/api/health

Endpoints:
POST /api/auth/register  { "name":"Your Name", "email":"you@example.com", "password":"secret123" }
POST /api/auth/login     { "email":"you@example.com", "password":"secret123" }
GET  /api/auth/me        Authorization: Bearer TOKEN
GET  /api/songs
POST /api/songs          { "title":"Song title", "artist":"Artist name", "audioUrl":"https://...", "imageUrl":"https://..." }
GET  /api/playlists      Authorization: Bearer TOKEN
POST /api/playlists      { "name":"My playlist" } + Authorization header
GET  /api/likes          Authorization: Bearer TOKEN
POST /api/likes/:songId  Authorization header
DELETE /api/likes/:songId Authorization header

Never upload .env or expose your MongoDB password/JWT secret in GitHub.
