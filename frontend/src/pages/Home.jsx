import { useState, useEffect } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

// Helper component for reusable Netflix rows
const MovieRow = ({ title, movies }) => {
  if (!movies || movies.length === 0) return null;
  return (
    <div className="movie-row-container pe-4 pt-3">
      <h2 className="movie-row-title">{title}</h2>
      <div className="movie-row">
        {movies.map((movie) => (
          <div key={movie._id} className="movie-card-wrapper">
            <Link to={`/movie/${movie._id}`} className="text-decoration-none text-white">
              <img src={movie.posterUrl} alt={movie.title} className="movie-poster shadow-lg" />
              <div className="movie-overlay">
                <h6 className="mb-1 text-truncate">{movie.title}</h6>
                <small className="text-success fw-bold">{movie.rating}/10 Match</small>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

const Home = () => {
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [personalizedMovies, setPersonalizedMovies] = useState([]);
  const [becauseWatchedMovies, setBecauseWatchedMovies] = useState([]);
  const [becauseTitle, setBecauseTitle] = useState('');
  
  const [heroMovie, setHeroMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const urlParams = new URLSearchParams(location.search);
  const searchQuery = urlParams.get('search');

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        if (searchQuery) {
          const { data } = await axios.get(`/api/movies/search?query=${searchQuery}`);
          setSearchResults(data);
          setLoading(false);
          return;
        }

        // 1. Fetch Trending
        const { data: trending } = await axios.get('/api/movies');
        setTrendingMovies(trending);
        
        if (trending.length > 0) {
          setHeroMovie(trending[Math.floor(Math.random() * Math.min(trending.length, 5))]);
        }

        // 2. If Logged In, fetch Personalized & "Because you watched"
        if (userInfo) {
          const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
          
          // Get Personalized
          axios.get(`/api/movies/recommendations/${userInfo._id}`, config)
            .then(res => setPersonalizedMovies(res.data))
            .catch(err => console.error("Error personalized:", err));

          // Get Profile for Watchlist
          axios.get(`/api/users/profile`, config)
            .then(async (res) => {
              const profile = res.data;
              if (profile.watchlist && profile.watchlist.length > 0) {
                // Determine latest watchlist item
                const latestWatch = profile.watchlist[profile.watchlist.length - 1];
                setBecauseTitle(latestWatch.title);
                
                // Fetch ML Recommendations using child-process endpoint we built
                const { data: mlData } = await axios.get(`/api/movies/recommend/${latestWatch.movieId}`);
                setBecauseWatchedMovies(mlData);
              }
            })
            .catch(err => console.error("Error profile:", err));
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching movies', error);
        setLoading(false);
      }
    };
    fetchAllData();
  }, [searchQuery]); // Re-run if search query changes

  if (loading) return <h2 className="mt-5 ms-5 ps-5 text-white">Loading...</h2>;

  return (
    <div style={{ marginLeft: '-15px', marginRight: '-15px', marginTop: '-16px' }}>
      
      {/* Hero Section (Only hide if searching) */}
      {!searchQuery && heroMovie && (
        <div 
          className="hero-banner" 
          style={{ backgroundImage: `url(${heroMovie.posterUrl.replace('w500', 'original')})`}}
        >
          <div className="hero-banner-mask"></div>
          <div className="hero-content">
            <h1 className="hero-title">{heroMovie.title}</h1>
            <p className="hero-desc">{heroMovie.description}</p>
            <Link to={`/movie/${heroMovie._id}`}>
              <Button variant="light" size="lg" className="me-3 fw-bold px-4 text-dark mb-3">
                <i className="fas fa-play"></i> Play
              </Button>
            </Link>
            <Button variant="secondary" size="lg" className="fw-bold px-4 bg-secondary bg-opacity-75 mb-3 text-white">
              <i className="fas fa-info-circle"></i> More Info
            </Button>
          </div>
        </div>
      )}

      {/* Render Search Results OR Home Rows */}
      {searchQuery ? (
        <MovieRow title={`Search Results for "${searchQuery}"`} movies={searchResults} />
      ) : (
        <>
          <MovieRow title="Trending Now" movies={trendingMovies} />
          
          {userInfo ? (
            <>
              <MovieRow title="Personalized Recommendations" movies={personalizedMovies} />
              {becauseTitle && becauseWatchedMovies.length > 0 && (
                 <MovieRow title={`Because you added "${becauseTitle}" to your Watchlist`} movies={becauseWatchedMovies} />
              )}
            </>
          ) : (
            <div className="text-center py-5">
              <h3 className="text-secondary fw-bold">Sign in to unlock personalized ML recommendations!</h3>
              <Link to="/login"><Button variant="outline-primary" className="mt-2 text-primary border-primary fw-bold px-4 py-2">Sign In Now</Button></Link>
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default Home;
