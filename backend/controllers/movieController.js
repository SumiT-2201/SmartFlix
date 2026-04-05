const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');

const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

// Mock Data for Fallback
const mockMovies = [
  { id: '1', title: 'The Matrix', overview: 'A computer hacker learns from mysterious rebels about the true nature of his reality.', vote_average: 8.7, return_poster: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&q=80&w=500' },
  { id: '2', title: 'Inception', overview: 'A thief who steals corporate secrets through the use of dream-sharing technology.', vote_average: 8.8, return_poster: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=500' },
  { id: '3', title: 'Interstellar', overview: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', vote_average: 8.6, return_poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=500' },
  { id: '4', title: 'The Dark Knight', overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham.', vote_average: 9.0, return_poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&q=80&w=500' },
  { id: '5', title: 'Avatar', overview: 'A paraplegic Marine dispatched to the moon Pandora on a unique mission.', vote_average: 7.8, return_poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=500' },
  { id: '6', title: 'Blade Runner', overview: 'A blade runner must pursue and terminate four replicants.', vote_average: 8.1, return_poster: 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?auto=format&fit=crop&q=80&w=500' }
];

const getMockData = () => mockMovies.map(movie => ({
  _id: movie.id,
  title: movie.title,
  description: movie.overview,
  genre: 'Sci-Fi / Action',
  rating: movie.vote_average,
  posterUrl: movie.return_poster,
  releaseDate: new Date()
}));

// Helper function to map TMDB movie format to our frontend format
const formatMovie = (movie) => ({
  _id: movie.id.toString(),
  title: movie.title,
  description: movie.overview,
  genre: 'Movie', 
  rating: movie.vote_average,
  posterUrl: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster',
  releaseDate: movie.release_date
});

// @desc    Get trending movies
// @route   GET /api/movies
// @access  Public
const getMovies = async (req, res) => {
  try {
    const { data } = await axios.get(`${TMDB_BASE_URL}/trending/movie/day`, {
      params: { api_key: API_KEY },
    });
    const movies = data.results.map(formatMovie);
    res.json(movies);
  } catch (error) {
    if (error.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
      return res.json(getMockData());
    }
    res.status(500).json({ message: error.response?.data?.status_message || error.message });
  }
};

// @desc    Search movies
// @route   GET /api/movies/search?query=...
// @access  Public
const searchMovies = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.json([]);

    const { data } = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: { api_key: API_KEY, query },
    });
    const movies = data.results.map(formatMovie);
    res.json(movies);
  } catch (error) {
    if (error.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
      return res.json(getMockData().filter(m => m.title.toLowerCase().includes(req.query.query?.toLowerCase() || '')));
    }
    res.status(500).json({ message: error.response?.data?.status_message || error.message });
  }
};

// @desc    Get single movie by ID
// @route   GET /api/movies/:id
// @access  Public
const getMovieById = async (req, res) => {
  try {
    const { data } = await axios.get(`${TMDB_BASE_URL}/movie/${req.params.id}`, {
      params: { api_key: API_KEY },
    });
    const movie = formatMovie(data);
    movie.genre = data.genres ? data.genres.map(g => g.name).join(', ') : 'Movie';
    res.json(movie);
  } catch (error) {
    if (error.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
      const found = getMockData().find(m => m._id === req.params.id);
      return found ? res.json(found) : res.status(404).json({ message: 'Movie not found' });
    }
    res.status(404).json({ message: 'Movie not found' });
  }
};

// @desc    Get recommended movies
// @route   GET /api/movies/recommendations/:userId
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    const { data } = await axios.get(`${TMDB_BASE_URL}/movie/top_rated`, {
      params: { api_key: API_KEY },
    });
    const movies = data.results.slice(0, 8).map(formatMovie);
    res.json(movies);
  } catch (error) {
    if (error.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
      return res.json(getMockData().reverse());
    }
    res.status(500).json({ message: error.response?.data?.status_message || error.message });
  }
};

// @desc    Get ML recommendations based on single movie ID integrating Python script
// @route   GET /api/movies/recommend/:movieId
// @access  Public or Private
const getMLRecommendations = async (req, res) => {
  try {
    const movieId = req.params.movieId;
    let movieTitle = '';

    try {
      const tmdbRes = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}`, {
        params: { api_key: API_KEY },
      });
      movieTitle = tmdbRes.data.title;
    } catch (apiErr) {
      if (apiErr.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
         const mockFound = getMockData().find(m => m._id === movieId);
         if (mockFound) movieTitle = mockFound.title;
         else return res.json(getMockData().slice(1, 4));
      } else {
        throw apiErr;
      }
    }

    const pyScriptPath = path.resolve(__dirname, '../../ml/recommender.py');
    const pythonProcess = spawn('python', [pyScriptPath, movieTitle]);

    let outputData = '';
    let errorData = '';

    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });
    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    pythonProcess.on('close', async (code) => {
      if (code !== 0 || errorData) {
        console.error('Python Script Error:', errorData);
        try {
          const fallbackRes = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}/recommendations`, { params: { api_key: API_KEY }});
          const movies = fallbackRes.data.results.slice(0, 5).map(formatMovie);
          return res.json(movies);
        } catch (fbError) {
          return res.json(getMockData().slice(0, 4));
        }
      }

      try {
        const mlResult = JSON.parse(outputData);
        if (mlResult.error) {
           return res.json(getMockData().slice(0, 4));
        }
        
        // Output exists from Python! Now try mapping it to API or fallback to Mock
        const recommendedTitles = mlResult.data;
        const detailedMovies = await Promise.all(
          recommendedTitles.map(async (title) => {
            try {
               const searchRes = await axios.get(`${TMDB_BASE_URL}/search/movie`, { params: { api_key: API_KEY, query: title } });
               return searchRes.data.results.length > 0 ? formatMovie(searchRes.data.results[0]) : null;
            } catch (err) {
               const mockMatch = getMockData().find(m => m.title.toLowerCase().includes(title.toLowerCase()));
               return mockMatch || null;
            }
          })
        );
        res.json(detailedMovies.filter(m => m !== null));
      } catch (parseError) {
        res.status(500).json({ message: 'Failed to parse ML output' });
      }
    });

  } catch (error) {
    if (error.response?.status === 401 || !API_KEY || API_KEY.includes('your_tmdb_api_key')) {
      return res.json(getMockData().slice(0, 5));
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMovies, getMovieById, getRecommendations, searchMovies, getMLRecommendations };
