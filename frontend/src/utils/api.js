/**
 * src/utils/api.js
 * ─────────────────────────────────────────────
 * Centralized Axios instance for all API calls.
 * Interceptors handle auth headers & global error logging.
 *
 * Why Axios over fetch()?
 *  - Automatic JSON parsing
 *  - Request/response interceptors
 *  - Better error objects with status codes
 *  - Request cancellation support
 */

import axios from "axios";

// Base URL comes from .env (falls back to localhost for development)
const BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create a custom Axios instance with default configuration
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 second timeout — prevents hanging requests
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─────────────────────────────────────────
// Request Interceptor
// Runs before every outgoing request
// ─────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Log outgoing requests in development
    if (process.env.NODE_ENV === "development") {
      console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────
// Response Interceptor
// Runs after every incoming response
// ─────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (process.env.NODE_ENV === "development") {
      console.log(`📥 API Response [${response.status}]:`, response.data);
    }
    return response;
  },
  (error) => {
    // Normalize error messages for consistent handling in components
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred";

    // Attach normalized message to the error object
    error.displayMessage = message;

    console.error("❌ API Error:", message);
    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────
// Profile API Methods
// ─────────────────────────────────────────

export const profileAPI = {
  /**
   * POST /api/profiles
   * Sends form data to backend, gets back formatted profile
   */
  create: (profileData) => api.post("/profiles", profileData),

  /**
   * GET /api/profiles
   * Fetches all saved profiles (latest first)
   */
  getAll: () => api.get("/profiles"),

  /**
   * GET /api/profiles/:id
   * Fetches a single profile by UUID
   */
  getById: (id) => api.get(`/profiles/${id}`),

  /**
   * DELETE /api/profiles/:id
   * Deletes a profile by UUID
   */
  delete: (id) => api.delete(`/profiles/${id}`),

  /**
   * GET /api/health
   * Check if the backend server is online
   */
  health: () => api.get("/health"),
};

export default api;
