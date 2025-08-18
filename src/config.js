// API Configuration for separate frontend/backend deployment
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'http://172.20.20.40:5000' // Update with your Render backend URL
  : 'http://localhost:5000'; // Use local backend for development

export default API_BASE_URL;
