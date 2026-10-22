import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = Platform.OS === 'web'
  ? 'http://localhost:8000/api'
  : 'http://10.0.2.2:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.message);
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: {
    name: string;
    phone: string;
    location: string;
    craft_category: string;
    experience: string;
    language: string;
  }) => api.post('/auth/register', data),
  login: (phone: string) => api.post('/auth/login', { phone }),
  me: () => api.get('/auth/me'),
};

export const statsAPI = {
  getStats: (userId: string) => api.get(`/stats/${userId}`),
};

export const productAPI = {
  create: (data: any) => api.post('/products/', data),
  list: (userId?: string) => api.get('/products/', { params: userId ? { user_id: userId } : {} }),
  get: (id: string) => api.get(`/products/${id}`),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImage: (id: string, formData: FormData) =>
    api.post(`/products/${id}/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const imageAPI = {
  removeBackground: (formData: FormData) =>
    api.post('/image/remove-background', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  enhance: (formData: FormData) =>
    api.post('/image/enhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  processFull: (formData: FormData) =>
    api.post('/image/process-full', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  analyze: (formData: FormData, language: string = 'hi', extraDetails: string = '') =>
    api.post('/image/analyze', formData, {
      params: { source_language: language, extra_details: extraDetails },
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const voiceAPI = {
  transcribe: (formData: FormData, language: string = 'hi') =>
    api.post('/voice/transcribe', formData, {
      params: { source_language: language },
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  generateCatalog: (formData: FormData, language: string = 'hi', category: string = 'handicraft') =>
    api.post('/voice/generate-catalog', formData, {
      params: { source_language: language, product_category: category },
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  textToCatalog: (text: string, language: string = 'hi', category: string = 'textiles') =>
    api.post('/voice/text-to-catalog', null, {
      params: { text, source_language: language, product_category: category },
    }),
};

export const pricingAPI = {
  suggest: (data: any) => api.post('/pricing/suggest', data),
  calculate: (data: any) => api.post('/pricing/calculate', data),
  categories: () => api.get('/pricing/categories'),
};

export const ondcAPI = {
  catalog: () => api.get('/ondc/catalog'),
  getProduct: (id: string) => api.get(`/ondc/catalog/${id}`),
  checkout: (data: {
    product_id: string;
    quantity: number;
    buyer_name: string;
    buyer_phone: string;
    buyer_address: string;
    payment_method?: string;
  }) => api.post('/ondc/checkout', data),
  getOrder: (orderId: string) => api.get(`/ondc/orders/${orderId}`),
  listOrders: (userId?: string) => api.get('/ondc/orders', { params: userId ? { user_id: userId } : {} }),
  listSellerProduct: (data: any) => api.post('/ondc/seller/list', data),
  getSellerProducts: (userId: string) => api.get(`/ondc/seller/${userId}`),
};

export const chatAPI = {
  send: (message: string, language: string = 'hi', context?: string) =>
    api.post('/chat/chat', { message, language, context }),
};

export default api;
