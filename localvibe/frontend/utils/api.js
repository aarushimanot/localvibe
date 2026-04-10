import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

// Events
export const getEvents = (params) => api.get('/events', { params });
export const getFeaturedEvents = () => api.get('/events/featured');
export const getEvent = (id) => api.get(`/events/${id}`);
export const createEvent = (data) => api.post('/events', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// Auth
export const loginUser = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');

// RSVP
export const toggleRSVP = (eventId) => api.post(`/rsvp/${eventId}`);
export const getRSVPStatus = (eventId) => api.get(`/rsvp/${eventId}/status`);

export default api;
