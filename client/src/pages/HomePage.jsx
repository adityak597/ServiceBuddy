import React, { useState, useEffect } from 'react';
import { checkBackendHealth, fetchServices, createService } from '../services/api';

const CATEGORIES = ['All', 'Plumbing', 'Electrical', 'Cleaning', 'Painting', 'Carpentry', 'Appliances'];

function HomePage() {
  // Backend & Database Health State
  const [healthStatus, setHealthStatus] = useState({
    loading: true,
    connected: false,
    data: null,
    error: null,
  });

  // Services State
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(null);

  // New Service Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Plumbing',
    price: '',
    durationMinutes: 60,
    description: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState({ error: null, success: null });

  // Fetch Health Check
  const fetchHealth = async () => {
    setHealthStatus((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await checkBackendHealth();
      setHealthStatus({
        loading: false,
        connected: true,
        data: data,
        error: null,
      });
    } catch (err) {
      setHealthStatus({
        loading: false,
        connected: false,
        data: null,
        error: err.message || 'Unable to connect to backend server',
      });
    }
  };

  // Fetch Services from API
  const loadServices = async (category) => {
    setServicesLoading(true);
    setServicesError(null);
    try {
      const data = await fetchServices(category);
      setServices(data);
    } catch (err) {
      setServicesError(err.message || 'Failed to load services');
    } finally {
      setServicesLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    let isMounted = true;
    checkBackendHealth()
      .then((data) => {
        if (isMounted) {
          setHealthStatus({ loading: false, connected: true, data, error: null });
        }
      })
      .catch((err) => {
        if (isMounted) {
          setHealthStatus({
            loading: false,
            connected: false,
            data: null,
            error: err.message || 'Unable to connect to backend server',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch services when selected category changes
  useEffect(() => {
    let isMounted = true;
    fetchServices(selectedCategory)
      .then((data) => {
        if (isMounted) {
          setServices(data);
          setServicesLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setServicesError(err.message || 'Failed to load services');
          setServicesLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  // Handle Form Input Change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Form Submit
  const handleAddService = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormFeedback({ error: null, success: null });

    try {
      await createService(formData);
      setFormFeedback({ success: 'Service added successfully!', error: null });
      setFormData({
        name: '',
        category: 'Plumbing',
        price: '',
        durationMinutes: 60,
        description: '',
      });
      setShowAddForm(false);
      // Reload services list
      loadServices(selectedCategory);
    } catch (err) {
      setFormFeedback({ error: err.message, success: null });
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      {/* Hero Welcome Section */}
      <div className="p-5 mb-4 bg-light rounded-4 shadow-sm text-center border">
        <h1 className="display-4 fw-bold text-primary mb-3">
          Welcome to ServiceBuddy
        </h1>
        <p className="lead text-secondary mb-4 mx-auto" style={{ maxWidth: '720px' }}>
          Your reliable on-demand platform connecting households with trusted
          professionals for plumbing, electrical repairs, deep cleaning, and more.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <span className="badge bg-primary-subtle text-primary border border-primary px-3 py-2 fs-6">
            🛠️ Plumbing
          </span>
          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning px-3 py-2 fs-6">
            ⚡ Electrical Repairs
          </span>
          <span className="badge bg-success-subtle text-success border border-success px-3 py-2 fs-6">
            🧹 Home Cleaning
          </span>
        </div>
      </div>

      {/* Backend & Database Health Check Card */}
      <div className="card shadow-sm mb-5 border-0 bg-white">
        <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h5 className="card-title mb-0 fw-bold">
            📡 System Health & Communication Status
          </h5>
          <button
            onClick={fetchHealth}
            className="btn btn-sm btn-outline-primary"
            disabled={healthStatus.loading}
          >
            {healthStatus.loading ? 'Checking...' : '🔄 Re-check Status'}
          </button>
        </div>
        <div className="card-body p-4">
          {healthStatus.loading ? (
            <div className="d-flex align-items-center text-muted">
              <div className="spinner-border spinner-border-sm me-3" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <span>Connecting to backend server at <code>/api/health</code>...</span>
            </div>
          ) : healthStatus.connected ? (
            <div>
              <div className="alert alert-success d-flex align-items-center mb-3" role="alert">
                <span className="fs-4 me-3">✅</span>
                <div>
                  <strong>Backend & MongoDB Connected Successfully!</strong>
                  <div className="small mt-1">{healthStatus.data.message}</div>
                </div>
              </div>
              <div className="row g-3">
                <div className="col-md-3">
                  <div className="p-3 bg-light rounded border">
                    <small className="text-muted d-block">Backend Server</small>
                    <span className="fw-bold text-success text-uppercase">
                      {healthStatus.data.status}
                    </span>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="p-3 bg-light rounded border">
                    <small className="text-muted d-block">MongoDB Database</small>
                    <span
                      className={`fw-bold text-uppercase ${
                        healthStatus.data.database?.connected
                          ? 'text-success'
                          : 'text-warning'
                      }`}
                    >
                      {healthStatus.data.database?.status || 'Disconnected'}
                    </span>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="p-3 bg-light rounded border">
                    <small className="text-muted d-block">API Service</small>
                    <span className="fw-bold">{healthStatus.data.service}</span>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="p-3 bg-light rounded border">
                    <small className="text-muted d-block">Server Timestamp</small>
                    <span className="small text-truncate d-block">
                      {new Date(healthStatus.data.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="alert alert-danger mb-0" role="alert">
              <div className="d-flex align-items-center mb-2">
                <span className="fs-4 me-2">⚠️</span>
                <strong>Could not reach the backend server</strong>
              </div>
              <p className="mb-2 small">
                Reason: {healthStatus.error}
              </p>
              <small className="text-muted">
                Make sure the backend server is running on port 5000 (<code>npm start</code> in the <code>server</code> directory).
              </small>
            </div>
          )}
        </div>
      </div>

      {/* Available Services Section (Live API Connection) */}
      <div className="card shadow-sm mb-5 border-0 bg-white">
        <div className="card-header bg-white border-bottom py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h4 className="fw-bold mb-0 text-dark">
              🧰 Available Services Catalog
            </h4>
            <small className="text-muted">Live data from MongoDB Atlas via Express API</small>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn btn-primary btn-sm"
          >
            {showAddForm ? '✕ Close Form' : '＋ Add New Service'}
          </button>
        </div>
        <div className="card-body p-4">
          {/* Feedback message for creation */}
          {formFeedback.success && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              {formFeedback.success}
              <button
                type="button"
                className="btn-close"
                onClick={() => setFormFeedback((prev) => ({ ...prev, success: null }))}
              ></button>
            </div>
          )}
          {formFeedback.error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {formFeedback.error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setFormFeedback((prev) => ({ ...prev, error: null }))}
              ></button>
            </div>
          )}

          {/* Add Service Inline Form */}
          {showAddForm && (
            <div className="p-4 mb-4 bg-light rounded-3 border">
              <h5 className="fw-bold mb-3">Add a New Service</h5>
              <form onSubmit={handleAddService}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Service Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      placeholder="e.g. Electrical Switchboard Repair"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-bold">Category *</label>
                    <select
                      className="form-select"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-bold">Price (₹) *</label>
                    <input
                      type="number"
                      className="form-control"
                      name="price"
                      placeholder="e.g. 599"
                      value={formData.price}
                      onChange={handleInputChange}
                      min="0"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Duration (Minutes)</label>
                    <input
                      type="number"
                      className="form-control"
                      name="durationMinutes"
                      value={formData.durationMinutes}
                      onChange={handleInputChange}
                      min="15"
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label small fw-bold">Description *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="description"
                      placeholder="Brief details about what the service covers"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 text-end">
                    <button
                      type="button"
                      className="btn btn-secondary me-2"
                      onClick={() => setShowAddForm(false)}
                      disabled={formSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={formSubmitting}
                    >
                      {formSubmitting ? 'Saving...' : 'Save Service'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Category Filter Pills */}
          <div className="d-flex flex-wrap gap-2 mb-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`btn btn-sm ${
                  selectedCategory === cat ? 'btn-primary' : 'btn-outline-secondary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Services Grid */}
          {servicesLoading ? (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border spinner-border-sm me-2" role="status"></div>
              Loading services from MongoDB...
            </div>
          ) : servicesError ? (
            <div className="alert alert-warning mb-0 p-4 border rounded-3 shadow-sm">
              <div className="d-flex align-items-center mb-2">
                <span className="fs-4 me-2">⚠️</span>
                <h6 className="mb-0 fw-bold text-dark">Could not retrieve services from database</h6>
              </div>
              <p className="mb-3 text-muted small">
                {servicesError}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button
                  onClick={() => loadServices(selectedCategory)}
                  className="btn btn-sm btn-primary"
                  disabled={servicesLoading}
                >
                  🔄 Retry Loading Services
                </button>
                <button
                  onClick={fetchHealth}
                  className="btn btn-sm btn-outline-secondary"
                >
                  📡 Check Database Status
                </button>
              </div>
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-3 text-muted border border-dashed">
              <div className="display-6 mb-2">🧹</div>
              <h5 className="fw-bold text-dark">No services found in this category</h5>
              <p className="text-secondary small mb-3">
                {selectedCategory === 'All'
                  ? 'Your database currently has no services. Click below to add your first service!'
                  : `There are currently no services listed under "${selectedCategory}".`}
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn btn-primary btn-sm"
              >
                ＋ Add First Service
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {services.map((item) => (
                <div key={item._id} className="col-md-6 col-lg-4">
                  <div className="card h-100 border shadow-sm p-3 bg-light">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge bg-primary-subtle text-primary border border-primary">
                        {item.category}
                      </span>
                      <span className="fw-bold text-success fs-5">
                        ₹{item.price}
                      </span>
                    </div>
                    <h5 className="fw-bold text-dark mb-2">{item.name}</h5>
                    <p className="small text-muted flex-grow-1 mb-3">
                      {item.description}
                    </p>
                    <div className="d-flex justify-content-between align-items-center text-muted small pt-2 border-top">
                      <span>⏱️ ~{item.durationMinutes} mins</span>
                      <span className="badge bg-success">Active</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Architecture / Role Overview */}
      <h4 className="fw-bold mb-3 text-dark">Platform Architecture & Roles</h4>
      <div className="row g-4">
        <div className="col-md-3">
          <div className="card h-100 border-0 shadow-sm p-3 bg-light">
            <h5 className="fw-bold text-primary mb-2">👤 Customers</h5>
            <p className="small text-muted mb-0">
              Browse available home services, select dates, schedule appointments, and review past service bookings.
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 border-0 shadow-sm p-3 bg-light">
            <h5 className="fw-bold text-success mb-2">🧰 Professionals</h5>
            <p className="small text-muted mb-0">
              Receive job alerts, accept or reject incoming bookings, update job status, and manage active service requests.
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 border-0 shadow-sm p-3 bg-light">
            <h5 className="fw-bold text-warning-emphasis mb-2">🏢 Agencies</h5>
            <p className="small text-muted mb-0">
              Oversee teams of service providers, monitor real-time schedules, and reassign tasks across team members.
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 border-0 shadow-sm p-3 bg-light">
            <h5 className="fw-bold text-danger mb-2">⚙️ Administrators</h5>
            <p className="small text-muted mb-0">
              Full control over platform categories, user accounts, dispute resolutions, and overall system audits.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
