// API Configuration for separate frontend/backend deployment

const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "http://localhost:5000"
    : "http://localhost:5000";

export default API_BASE_URL;
