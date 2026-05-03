import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  if (user) {
    if (user.role === 'ROLE_ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'ROLE_DOCTOR') return <Navigate to="/doctor/dashboard" replace />;
    return <Navigate to="/patient/dashboard" replace />;
  }

  return (
    <div className="container" style={{ textAlign: 'center', padding: '5rem 0' }}>
      <h1 className="page-title" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Welcome to CareSync</h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
        Your health, our priority. Book appointments with top doctors instantly.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        <a href="/login" className="btn">Sign In</a>
        <a href="/register" className="btn btn-secondary">Get Started</a>
      </div>
    </div>
  );
};

export default Home;
