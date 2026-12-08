const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const { getLikes, addLike, removeLike } = require('../controllers/likeController');
router.use(protect);
router.get('/', getLikes);
router.post('/:songId', addLike);
router.delete('/:songId', removeLike);
module.exports = router;
