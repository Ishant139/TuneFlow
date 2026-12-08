const User = require('../models/User');
const Song = require('../models/Song');

exports.getLikes = async (req, res) => {
  const user = await User.findById(req.user._id).populate('likedSongs');
  res.json(user.likedSongs);
};

exports.addLike = async (req, res) => {
  const song = await Song.findById(req.params.songId);
  if (!song) return res.status(404).json({ message: 'Song not found.' });
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { likedSongs: song._id } });
  res.json({ message: 'Song liked.' });
};

exports.removeLike = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { likedSongs: req.params.songId } });
  res.json({ message: 'Song unliked.' });
};
