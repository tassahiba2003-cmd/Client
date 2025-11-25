import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    // DEBUG : On affiche le token dans la console pour être sûr qu'il part bien
    console.log("🚀 Envoi requête avec token :", token.substring(0, 10) + "...");
  } else {
    console.warn("⚠️ Attention : Requête envoyée SANS token !");
  }
  return config;
});

export default api;