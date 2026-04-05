import { useState, useEffect } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Recommendations = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) {
          navigate('/login');
          return;
        }
        
        const token = JSON.parse(userInfo).token;
        const userId = JSON.parse(userInfo)._id;

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const { data } = await axios.get(`/api/movies/recommendations/${userId}`, config);
        setMovies(data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching recommendations');
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [navigate]);

  return (
    <div>
      <h1 className="mb-4">Your AI Recommendations <i className="fas fa-magic text-primary"></i></h1>
      {loading ? (
        <h2>Generating Recommendations...</h2>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <Row>
          {movies.map((movie) => (
            <Col key={movie._id} sm={12} md={6} lg={4} xl={3} className="mb-4">
              <Card className="h-100 bg-dark text-white border-secondary shadow recommendation-card border-primary">
                <Card.Img variant="top" src={movie.posterUrl} style={{ height: '350px', objectFit: 'cover' }} />
                <Card.Body className="d-flex flex-column">
                  <span className="badge bg-primary mb-2 align-self-start">98% Match</span>
                  <Card.Title>{movie.title}</Card.Title>
                  <Card.Text>
                    <strong>Genre:</strong> {movie.genre}
                  </Card.Text>
                  <Link to={`/movie/${movie._id}`} className="mt-auto">
                    <Button variant="outline-light" className="w-100">View Details</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default Recommendations;
