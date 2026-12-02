import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fetchCurrentUser, fetchServices } from '../services/api';
import { useAuth } from '../context/useAuth';

function DashboardPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [welcomeBanner, setWelcomeBanner] = useState(
    () => location.state?.welcomeMessage || ''
  );
  const [profile, setProfile] = useState(user);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    if (token) {
      fetchCurrentUser(token)
        .then((freshUser) => {
          if (isMounted) {
            setProfile(freshUser);
            setProfileLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setProfileError(err.message || 'Session expired. Please log in again.');
            setProfileLoading(false);
          }
        });
    }

    fetchServices('All')
      .then((data) => {
        if (isMounted) {
          setServices(data);
          setServicesLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setServicesLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const activeUser = profile || user;

  return (
    <div className="container py-5">
      {welcomeBanner && (
        <div className="alert alert-success alert-dismissible fade show shadow-sm mb-4" role="alert">
          ✅ <strong>{welcomeBanner}</strong>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setWelcomeBanner('')}
          ></button>
        </div>
      )}

      {profileError && (
        <div className="alert alert-danger mb-4" role="alert">
          ⚠️ {profileError}
        </div>
      )}

      {/* Header Banner */}
      <div className="p-4 p-md-5 mb-4 bg-light rounded-4 shadow-sm border d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <span className="badge bg-primary-subtle text-primary border border-primary mb-2 px-3 py-2">
            Customer Dashboard
          </span>
          <h1 className="h2 fw-bold text-dark mb-1">
            Welcome back, {activeUser?.name || 'Customer'}!
          </h1>
          <p className="text-secondary mb-0">
            Manage your account details and explore available home services.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/" className="btn btn-outline-primary">
            🧰 Browse All Services
          </Link>
          <button type="button" onClick={handleLogout} className="btn btn-danger">
            Logout
          </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Profile Card */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">👤 Account Profile</h5>
              <span className="badge bg-success">
                {profileLoading ? 'Syncing...' : 'Verified Session'}
              </span>
            </div>
            <div className="card-body p-4">
              <ul className="list-group list-group-flush">
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted small">Full Name</span>
                  <span className="fw-semibold">{activeUser?.name || '-'}</span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted small">Email</span>
                  <span className="fw-semibold">{activeUser?.email || '-'}</span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted small">Phone</span>
                  <span className="fw-semibold">
                    {activeUser?.phone ? activeUser.phone : 'Not provided'}
                  </span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted small">Account Role</span>
                  <span className="badge bg-primary text-uppercase">
                    {activeUser?.role || 'customer'}
                  </span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted small">Member Since</span>
                  <span className="small text-secondary">
                    {activeUser?.createdAt
                      ? new Date(activeUser.createdAt).toLocaleDateString()
                      : 'Today'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Services Quick View */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">🛠️ Available Home Services</h5>
              <Link to="/" className="btn btn-sm btn-outline-primary">
                View Catalog
              </Link>
            </div>
            <div className="card-body p-4">
              {servicesLoading ? (
                <div className="text-center py-4 text-muted">
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  Loading services...
                </div>
              ) : services.length === 0 ? (
                <div className="text-center py-4 text-muted bg-light rounded-3">
                  No services available right now. Visit the homepage to add one.
                </div>
              ) : (
                <div className="row g-3">
                  {services.slice(0, 4).map((service) => (
                    <div key={service._id} className="col-md-6">
                      <div className="p-3 bg-light rounded-3 border h-100 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="badge bg-primary-subtle text-primary">
                            {service.category}
                          </span>
                          <span className="fw-bold text-success">₹{service.price}</span>
                        </div>
                        <h6 className="fw-bold mb-1">{service.name}</h6>
                        <p className="small text-muted mb-2 flex-grow-1">
                          {service.description}
                        </p>
                        <small className="text-secondary">
                          ⏱️ ~{service.durationMinutes} mins
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
