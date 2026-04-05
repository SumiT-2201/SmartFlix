const User = require('../models/User');

// @desc    Add movie to watchlist
// @route   POST /api/users/watchlist
// @access  Private
const addToWatchlist = async (req, res) => {
  try {
    const { movieId, title, posterUrl } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
      const alreadyAdded = user.watchlist.find(movie => movie.movieId === movieId.toString());
      if (alreadyAdded) {
        return res.status(400).json({ message: 'Movie already in watchlist' });
      }

      user.watchlist.push({ movieId, title, posterUrl });
      await user.save();
      res.status(201).json({ message: 'Added to watchlist', watchlist: user.watchlist });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user watchlist
// @route   GET /api/users/watchlist
// @access  Private
const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json(user.watchlist);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rate a movie
// @route   POST /api/users/ratings
// @access  Private
const rateMovie = async (req, res) => {
  try {
    const { movieId, rating } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
      const existingRating = user.ratings.find(r => r.movieId === movieId.toString());
      if (existingRating) {
        existingRating.rating = rating;
      } else {
        user.ratings.push({ movieId, rating });
      }
      await user.save();
      res.status(201).json({ message: 'Rating saved', ratings: user.ratings });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile (watchlist & ratings)
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addToWatchlist, getWatchlist, rateMovie, getUserProfile };
