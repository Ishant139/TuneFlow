require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
const authRoutes = require('./routes/authRoutes');
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : 'http://localhost:5173' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'TuneFlow API is running' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/songs', require('./routes/songRoutes'));
app.use('/api/playlists', require('./routes/playlistRoutes'));
app.use('/api/likes', require('./routes/likeRoutes'));
app.use((req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`TuneFlow API running on port ${PORT}`)))
  .catch(error => { console.error('Server startup failed:', error.message); process.exit(1); });
