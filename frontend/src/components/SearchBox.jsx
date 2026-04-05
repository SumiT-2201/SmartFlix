import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const SearchBox = () => {
  const [keyword, setKeyword] = useState('');
  const navigate = useNavigate();

  const submitHandler = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/?search=${keyword}`);
    } else {
      navigate('/');
    }
  };

  return (
    <Form onSubmit={submitHandler} className="d-flex me-3">
      <Form.Control
        type="text"
        name="q"
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Search Movies..."
        className="mr-sm-2 ms-sm-5 bg-dark text-white border-secondary"
      ></Form.Control>
      <Button type="submit" variant="outline-primary" className="ms-2">
        Search
      </Button>
    </Form>
  );
};

export default SearchBox;
