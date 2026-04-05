const express = require('express');
const router = express.Router();
const { getMovies, getMovieById, getRecommendations, searchMovies, getMLRecommendations } = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(getMovies);
router.route('/search').get(searchMovies);
router.route('/:id').get(getMovieById);
router.route('/recommendations/:userId').get(protect, getRecommendations);
router.route('/recommend/:movieId').get(getMLRecommendations);

module.exports = router;
