import React, { useState, useEffect } from 'react';
import api from '../services/api';

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bookingFormData, setBookingFormData] = useState({ doctorId: '', date: '', time: '' });
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctorsRes, appointmentsRes] = await Promise.all([
        api.get('/api/doctors/public'),
        api.get('/api/appointments/patient')
      ]);
      setDoctors(doctorsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');
    try {
      await api.post('/api/appointments', {
        doctorId: bookingFormData.doctorId,
        date: bookingFormData.date,
        time: bookingFormData.time + ':00' // append seconds to match LocalTime format depending on spring parsing
      });
      setBookingSuccess('Appointment booked successfully!');
      fetchData(); // Refresh appointments
      setBookingFormData({ doctorId: '', date: '', time: '' });
    } catch (err) {
      setBookingError(err.response?.data?.error || Object.values(err.response?.data || {})[0] || 'Booking failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container dashboard-layout">
      <h2 className="page-title">Patient Dashboard</h2>
      
      <div className="grid">
        <div className="card">
          <h3>Book Appointment</h3>
          {bookingError && <div className="error-msg">{bookingError}</div>}
          {bookingSuccess && <div style={{ color: 'var(--success-color)', fontSize: '0.875rem' }}>{bookingSuccess}</div>}
          <form onSubmit={handleBook} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label>Select Doctor</label>
              <select 
                className="form-control"
                value={bookingFormData.doctorId} 
                onChange={(e) => setBookingFormData({...bookingFormData, doctorId: e.target.value})}
                required
              >
                <option value="">Choose a doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.name} ({d.specialization}) - ₹{d.fees} - {d.isAvailableToday ? 'Available' : 'Unavailable'}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={bookingFormData.date}
                onChange={(e) => setBookingFormData({...bookingFormData, date: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input 
                type="time" 
                className="form-control" 
                value={bookingFormData.time}
                onChange={(e) => setBookingFormData({...bookingFormData, time: e.target.value})}
                required 
              />
            </div>
            <button className="btn" type="submit" style={{width: '100%'}}>Book Now</button>
          </form>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3>My Appointments</h3>
          <div style={{ marginTop: '1rem' }}>
            {appointments.length === 0 ? <p>No appointments found.</p> : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                    <th style={{ padding: '0.5rem' }}>Doctor</th>
                    <th>Specialization</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(app => (
                    <tr key={app.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '0.5rem' }}>Dr. {app.doctorName}</td>
                      <td>{app.doctorSpecialization}</td>
                      <td>{app.date} {app.time.substring(0,5)}</td>
                      <td>
                        <span className={`badge badge-${app.status.toLowerCase()}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
