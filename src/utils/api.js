import axios from 'axios';

const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

export function authHeader(){
  const token = localStorage.getItem('jwt');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default axios.create({
  baseURL: apiBase,
  headers: { 'Content-Type': 'application/json' }
});
