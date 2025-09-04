import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const createShortUrl = (data) => {
  return apiClient.post('/shorturls', data);
};

export const getAllUrls = () => {
  return apiClient.get('/shorturls');
};

