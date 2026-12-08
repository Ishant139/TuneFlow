const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const { getPlaylists, createPlaylist, deletePlaylist, addSong, removeSong } = require('../controllers/playlistController');
router.use(protect);
router.route('/').get(getPlaylists).post(createPlaylist);
router.delete('/:id', deletePlaylist);
router.post('/:id/songs', addSong);
router.delete('/:id/songs/:songId', removeSong);
module.exports = router;
