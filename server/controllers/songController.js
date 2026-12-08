const Song = require('../models/Song');

exports.getSongs = async (req, res) => {
  try {
    const { search, artist, album } = req.query;
    const filter = {};
    if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { artist: new RegExp(search, 'i') }, { album: new RegExp(search, 'i') }];
    if (artist) filter.artist = new RegExp(artist, 'i');
    if (album) filter.album = new RegExp(album, 'i');
    const songs = await Song.find(filter).sort({ createdAt: -1 });
    res.json(songs);
  } catch (error) { res.status(500).json({ message: 'Could not fetch songs.' }); }
};

exports.createSong = async (req, res) => {
  try {
    const { title, artist, album, imageUrl, audioUrl, duration, genre } = req.body;
    if (!title || !artist) return res.status(400).json({ message: 'Song title and artist are required.' });
    const song = await Song.create({ title, artist, album, imageUrl, audioUrl, duration, genre });
    res.status(201).json(song);
  } catch (error) { res.status(500).json({ message: 'Could not create song.' }); }
};
