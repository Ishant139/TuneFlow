const router = require('express').Router();
const { getSongs, createSong } = require('../controllers/songController');
router.get('/', getSongs);
router.post('/', createSong);
module.exports = router;
