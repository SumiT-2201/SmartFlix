import { useState, useEffect } from 'react';
import { Row, Col, ListGroup, Card, Button, Form, Image } from 'react-bootstrap';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState({});
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const { data } = await axios.get(`/api/movies/${id}`);
        setMovie(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching movie details', error);
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  const addToWatchlistHandler = async () => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.post('/api/users/watchlist', { movieId: id, title: movie.title, posterUrl: movie.posterUrl }, config);
      setMessage('Added to Watchlist!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error adding to watchlist');
    }
  };

  const rateMovieHandler = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      navigate('/login');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.post('/api/users/ratings', { movieId: id, rating: Number(rating) }, config);
      setMessage('Rating submitted successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error submitting rating');
    }
  };

  if (loading) return <h2>Loading...</h2>;
  if (!movie.title) return <h2>Movie not found</h2>;

  return (
    <>
      <Link className="btn btn-light my-3" to="/">Go Back</Link>
      {message && <div className="alert alert-info">{message}</div>}
      <Row>
        <Col md={4}><Image src={movie.posterUrl} alt={movie.title} fluid className="rounded shadow" /></Col>
        <Col md={5}>
          <ListGroup variant="flush" className="bg-dark rounded shadow">
            <ListGroup.Item className="bg-dark text-white border-secondary"><h3>{movie.title}</h3></ListGroup.Item>
            <ListGroup.Item className="bg-dark text-white border-secondary"><strong>Genre:</strong> {movie.genre}</ListGroup.Item>
            <ListGroup.Item className="bg-dark text-white border-secondary"><strong>Global Rating:</strong> {movie.rating} / 10</ListGroup.Item>
            <ListGroup.Item className="bg-dark text-white border-secondary"><strong>Description:</strong> {movie.description}</ListGroup.Item>
          </ListGroup>
        </Col>
        <Col md={3}>
          <Card className="bg-dark text-white border-secondary shadow">
            <ListGroup variant="flush">
              <ListGroup.Item className="bg-dark text-white border-secondary">
                <Button onClick={addToWatchlistHandler} className="btn-block w-100 btn-primary" type="button">
                  <i className="fas fa-bookmark"></i> Add to Watchlist
                </Button>
              </ListGroup.Item>
              <ListGroup.Item className="bg-dark text-white border-secondary">
                <Form onSubmit={rateMovieHandler}>
                  <Form.Group controlId="rating">
                    <Form.Label>Rate this Movie</Form.Label>
                    <Form.Control as="select" value={rating} onChange={(e) => setRating(e.target.value)} className="bg-secondary text-white border-0 mb-2">
                      <option value="">Select...</option>
                      {[1,2,3,4,5,6,7,8,9,10].map(x => (
                        <option key={x} value={x}>{x} Stars</option>
                      ))}
                    </Form.Control>
                  </Form.Group>
                  <Button type="submit" variant="outline-light" className="w-100 mt-2">Submit Rating</Button>
                </Form>
              </ListGroup.Item>
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default MovieDetails;
