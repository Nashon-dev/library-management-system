
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { readingListCount } = useReadingList();

  const linkStyle = {
    color: '#ffffff',
    textDecoration: 'none',
  };

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 5%',
        backgroundColor: '#1e293b',
        color: '#ffffff',
        flexWrap: 'wrap',
        gap: '16px',
      }}
    >
      <Link
        to="/"
        style={{
          ...linkStyle,
          fontSize: '20px',
          fontWeight: 'bold',
        }}
      >
        Library Management System
      </Link>

      <div
        style={{
          display: 'flex',
          gap: '24px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Link to="/" style={linkStyle}>
          Home
        </Link>

        <Link to="/reading-list" style={linkStyle}>
          Reading List ({readingListCount})
        </Link>

        <Link to="/booking" style={linkStyle}>
          Book a Space
        </Link>

        <Link to="/booking-calendar" style={linkStyle}>
          Booking Calendar
        </Link>

        <Link to="/login" style={linkStyle}>
          Login
        </Link>

        <Link to="/register" style={linkStyle}>
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
