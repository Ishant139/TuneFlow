const Playlist = require('../models/Playlist');
const Song = require('../models/Song');

exports.getPlaylists = async (req, res) => {
  try { res.json(await Playlist.find({ user: req.user._id }).populate('songs').sort({ createdAt: -1 })); }
  catch (error) { res.status(500).json({ message: 'Could not fetch playlists.' }); }
};

exports.createPlaylist = async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Playlist name is required.' });
    const playlist = await Playlist.create({ name, user: req.user._id });
    res.status(201).json(playlist);
  } catch (error) { res.status(500).json({ message: 'Could not create playlist.' }); }
};

exports.deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!playlist) return res.status(404).json({ message: 'Playlist not found.' });
    res.json({ message: 'Playlist deleted.' });
  } catch (error) { res.status(500).json({ message: 'Could not delete playlist.' }); }
};

exports.addSong = async (req, res) => {
  try {
    const [playlist, song] = await Promise.all([
      Playlist.findOne({ _id: req.params.id, user: req.user._id }),
      Song.findById(req.body.songId)
    ]);
    if (!playlist) return res.status(404).json({ message: 'Playlist not found.' });
    if (!song) return res.status(404).json({ message: 'Song not found.' });
    if (!playlist.songs.some(id => id.equals(song._id))) playlist.songs.push(song._id);
    await playlist.save();
    res.json(await playlist.populate('songs'));
  } catch (error) { res.status(500).json({ message: 'Could not add song.' }); }
};

exports.removeSong = async (req, res) => {
  try {
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) return res.status(404).json({ message: 'Playlist not found.' });
    playlist.songs = playlist.songs.filter(id => !id.equals(req.params.songId));
    await playlist.save();
    res.json(await playlist.populate('songs'));
  } catch (error) { res.status(500).json({ message: 'Could not remove song.' }); }
};
