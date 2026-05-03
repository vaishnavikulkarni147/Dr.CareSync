import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const DoctorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorProfile, setDoctorProfile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // First get doctor profile using user id
      const profileRes = await api.get(`/api/doctors/user/${user.id}`);
      setDoctorProfile(profileRes.data);

      const appointmentsRes = await api.get(`/api/appointments/doctor/${profileRes.data.id}`);
      setAppointments(appointmentsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await api.put(`/api/appointments/${appointmentId}/status?status=${status}`);
      fetchData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAvailabilityToggle = async () => {
    try {
      await api.put(`/api/doctors/${doctorProfile.id}/availability?isAvailable=${!doctorProfile.isAvailableToday}`);
      fetchData();
    } catch (err) {
      alert('Failed to update availability');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container dashboard-layout">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Doctor Dashboard</h2>
        {doctorProfile && (
          <button 
            className={`btn ${doctorProfile.isAvailableToday ? 'btn-danger' : 'btn-success'}`}
            onClick={handleAvailabilityToggle}
          >
            {doctorProfile.isAvailableToday ? 'Mark Unavailable' : 'Mark Available'}
          </button>
        )}
      </div>

      <div className="card">
        <h3>Appointments Request</h3>
        <div style={{ marginTop: '1rem' }}>
          {appointments.length === 0 ? <p>No appointments assigned.</p> : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                  <th style={{ padding: '0.5rem' }}>Patient Name</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(app => (
                  <tr key={app.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '0.5rem' }}>{app.patientName}</td>
                    <td>{app.date} {app.time.substring(0,5)}</td>
                    <td>
                      <span className={`badge badge-${app.status.toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>
                      {app.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-success" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleStatusUpdate(app.id, 'APPROVED')}>Approve</button>
                          <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleStatusUpdate(app.id, 'REJECTED')}>Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
