import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Create axios instances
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

// Add token to requests and handle responses
const setupInterceptors = (apiInstance) => {
  apiInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  apiInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
};

// Setup interceptors for all API instances
setupInterceptors(authAPI);
setupInterceptors(adminAPI);
setupInterceptors(staffAPI);
setupInterceptors(studentAPI);