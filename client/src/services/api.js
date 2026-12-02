/**
 * ServiceBuddy API Service
 * Handles HTTP requests between the React frontend and Express backend.
 */

const API_BASE_URL = '/api';

/**
 * Checks backend health status
 * @returns {Promise<Object>} JSON response from /api/health
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching backend health:', error);
    throw error;
  }
}

/**
 * Retrieves services with optional category filter
 * @param {string} category - Category filter (e.g., 'All', 'Plumbing', etc.)
 * @returns {Promise<Array>} List of service objects
 */
export async function fetchServices(category = 'All') {
  try {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const response = await fetch(`${API_BASE_URL}/services${query}`);
    const data = await response.json();
    if (!response.ok) {
      const errorDetail = data.error || data.message || `HTTP error! status: ${response.status}`;
      throw new Error(errorDetail);
    }
    return data.data || [];
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
}

/**
 * Retrieves a single service by ID
 * @param {string} id - MongoDB ObjectId string
 * @returns {Promise<Object>} Service object
 */
export async function fetchServiceById(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/services/${id}`);
    const data = await response.json();
    if (!response.ok) {
      const errorDetail = data.error || data.message || `HTTP error! status: ${response.status}`;
      throw new Error(errorDetail);
    }
    return data.data;
  } catch (error) {
    console.error('Error fetching service by ID:', error);
    throw error;
  }
}

/**
 * Creates a new service
 * @param {Object} serviceData - Service fields (name, description, category, price, durationMinutes)
 * @returns {Promise<Object>} Created service response
 */
export async function createService(serviceData) {
  try {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serviceData),
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMessage = data.errors ? data.errors.join(', ') : (data.error || data.message);
      throw new Error(errorMessage || `HTTP error! status: ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error('Error creating service:', error);
    throw error;
  }
}

/**
 * Registers a new customer account
 * @param {Object} userData - { name, email, password, phone }
 * @returns {Promise<Object>} { success, token, user, message }
 */
export async function registerCustomer(userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMessage = data.errors ? data.errors.join(', ') : (data.error || data.message);
      throw new Error(errorMessage || `Registration failed with status ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error('Error registering customer:', error);
    throw error;
  }
}

/**
 * Authenticates user and gets JWT token
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} { success, token, user, message }
 */
export async function loginCustomer(credentials) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMessage = data.error || data.message || 'Login failed';
      throw new Error(errorMessage);
    }
    return data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
}

/**
 * Fetches current authenticated user profile
 * @param {string} token - JWT token
 * @returns {Promise<Object>} User profile object
 */
export async function fetchCurrentUser(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to authenticate profile');
    }
    return data.user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
}
