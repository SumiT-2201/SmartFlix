import { Navbar, Nav } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import SearchBox from './SearchBox';

const Header = () => {
  return (
    <header>
      <Navbar variant="dark" expand="lg" collapseOnSelect fixed="top">
        <div className="container-fluid px-4">
          <LinkContainer to="/">
            <Navbar.Brand>SMARTFLIX</Navbar.Brand>
          </LinkContainer>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <SearchBox />
            <Nav className="ms-auto align-items-center">
              <LinkContainer to="/recommendations">
                <Nav.Link className="fw-bold">Recommendations</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/login">
                <Nav.Link className="fw-bold">Sign In</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/signup">
                <Nav.Link className="fw-bold">Sign Up</Nav.Link>
              </LinkContainer>
            </Nav>
          </Navbar.Collapse>
        </div>
      </Navbar>
    </header>
  );
};

export default Header;
