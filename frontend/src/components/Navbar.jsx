import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">CareSync</Link>
        <div className="navbar-links">
          {user ? (
            <>
              <span className="user-greeting">Hello, {user.name}</span>
              {user.role === 'ROLE_PATIENT' && <Link to="/patient/dashboard">Dashboard</Link>}
              {user.role === 'ROLE_DOCTOR' && <Link to="/doctor/dashboard">Dashboard</Link>}
              {user.role === 'ROLE_ADMIN' && <Link to="/admin/dashboard">Dashboard</Link>}
              <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">Login</Link>
              <Link to="/register" className="btn">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
