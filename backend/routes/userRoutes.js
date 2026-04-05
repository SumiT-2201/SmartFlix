const express = require('express');
const router = express.Router();
const { addToWatchlist, getWatchlist, rateMovie, getUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.route('/profile').get(protect, getUserProfile);
router.route('/watchlist').post(protect, addToWatchlist).get(protect, getWatchlist);
router.route('/ratings').post(protect, rateMovie);

module.exports = router;
