import { useState } from 'react';
import { Form, Button, Row, Col, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      const { data } = await axios.post('/api/auth/login', { email, password }, config);
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center mt-5">
      <div className="w-100" style={{ maxWidth: '400px' }}>
        <h1 className="text-center mb-4">Sign In</h1>
        {error && <div className="alert alert-danger">{error}</div>}
        <Form onSubmit={submitHandler} className="bg-dark p-4 rounded shadow">
          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-secondary text-white border-0"
              required
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-secondary text-white border-0"
              required
            />
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100">
            Sign In
          </Button>

          <Row className="py-3">
            <Col className="text-center text-muted">
              New Customer? <Link to="/signup" className="text-primary">Register</Link>
            </Col>
          </Row>
        </Form>
      </div>
    </Container>
  );
};

export default Login;
