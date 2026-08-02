import axios from 'axios';
import { Dataset, CleaningOptions, AuditLogItem } from '../types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginUser = async (credentials: any) => {
  const res = await api.post('/auth/login', credentials);
  return res.data;
};

export const registerUser = async (data: any) => {
  const res = await api.post('/auth/register', data);
  return res.data;
};

export const fetchUserProfile = async () => {
  const res = await api.get('/auth/profile');
  return res.data;
};

// Datasets
export const uploadDatasetFile = async (file: File, onProgress?: (pct: number) => void) => {
  const formData = new FormData();
  formData.append('dataset', file);

  const res = await api.post('/datasets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        if (onProgress) onProgress(percentCompleted);
      }
    },
  });
  return res.data as Dataset;
};

export const getDatasets = async () => {
  const res = await api.get('/datasets');
  return res.data as Dataset[];
};

export const getDatasetById = async (id: string) => {
  const res = await api.get(`/datasets/${id}`);
  return res.data as Dataset;
};

export const deleteDataset = async (id: string) => {
  const res = await api.delete(`/datasets/${id}`);
  return res.data;
};

// Data Cleaning
export const triggerCleanDataset = async (id: string, options: Partial<CleaningOptions>) => {
  const res = await api.post(`/${id}/clean`, options);
  return res.data as { success: boolean; dataset: Dataset; previewData: any[] };
};

// Report Export
export const getDownloadReportUrl = (id: string, type: 'pdf' | 'excel' | 'csv' | 'html') => {
  const token = localStorage.getItem('token') || '';
  return `${API_BASE}/${id}/report?type=${type}&token=${token}`;
};

// Audit Logs
export const getAuditLogs = async () => {
  const res = await api.get('/audit-logs');
  return res.data as AuditLogItem[];
};

export default api;
