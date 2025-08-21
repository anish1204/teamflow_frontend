import axios from 'axios';
import Router from 'next/router';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/', 
  withCredentials: true,            
});

// Interceptor to catch expired tokens
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export default api;
