import axios from 'axios';

// Base API URL
const BASE_URL = 'http://localhost:5000/api';

// Create axios instances scoped by functionality/role
export const authAPI = axios.create({
  baseURL: `${BASE_URL}/auth`,
});

export const adminAPI = axios.create({
  baseURL: `${BASE_URL}/admin`,
});

export const staffAPI = axios.create({
  baseURL: `${BASE_URL}/staff`,
});

export const studentAPI = axios.create({
  baseURL: `${BASE_URL}/student`,
});

/**
 * Setup interceptors for API instance
 * - Attach Authorization header with Bearer token if token exists
 * - Handle 401 Unauthorized responses globally by clearing token and redirecting login
 * @param {AxiosInstance} apiInstance 
 */
const setupInterceptors = (apiInstance) => {
  // Request interceptor to add token
  apiInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response interceptor to handle 401 errors
  apiInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        // Optionally preserve current path for redirect after login
        // window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
};

// Attach interceptors to all API instances
setupInterceptors(authAPI);
setupInterceptors(adminAPI);
setupInterceptors(staffAPI);
setupInterceptors(studentAPI);
