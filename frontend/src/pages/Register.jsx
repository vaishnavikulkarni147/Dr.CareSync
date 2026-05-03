import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ROLE_PATIENT',
    specialization: '',
    experience: '',
    fees: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };
      
      if (formData.role === 'ROLE_DOCTOR') {
        payload.specialization = formData.specialization;
        payload.experience = parseInt(formData.experience, 10);
        payload.fees = parseFloat(formData.fees);
      }

      const user = await register(payload);
      if (user.role === 'ROLE_DOCTOR') navigate('/doctor/dashboard');
      else navigate('/patient/dashboard');
    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.response?.data) {
        // Validation errors map
        setError(Object.values(err.response.data)[0]);
      } else {
        setError('Registration failed');
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h2 className="page-title" style={{ textAlign: 'center' }}>Create Account</h2>
        {error && <div className="error-msg" style={{ marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>I am a...</label>
            <select name="role" className="form-control" value={formData.role} onChange={handleChange}>
              <option value="ROLE_PATIENT">Patient</option>
              <option value="ROLE_DOCTOR">Doctor</option>
            </select>
          </div>

          {formData.role === 'ROLE_DOCTOR' && (
            <>
              <div className="form-group">
                <label>Specialization</label>
                <input type="text" name="specialization" className="form-control" value={formData.specialization} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Experience (Years)</label>
                <input type="number" name="experience" className="form-control" value={formData.experience} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Consultation Fees (₹)</label>
                <input type="number" name="fees" className="form-control" value={formData.fees} onChange={handleChange} required />
              </div>
            </>
          )}

          <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>Register</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
