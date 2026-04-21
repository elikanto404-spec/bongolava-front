// lib/api.ts - Version FINALE et CORRECTE
import axios from 'axios';

const API_URL = '/api';  // ← Changé : plus d'URL absolue

const api = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true,
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.code === 'ECONNABORTED') {
            console.error('Timeout - Le serveur ne répond pas');
        } else if (!error.response) {
            console.error('Network Error');
        }
        return Promise.reject(error);
    }
);

// ============================================
// API JOBS
// ============================================
export const jobsAPI = {
    getAll: (params?: any) => api.get('/jobs', { params }),
    getById: (id: string | number) => api.get(`/jobs/${id}`),
    create: (data: any) => api.post('/jobs', data),
    update: (id: string | number, data: any) => api.put(`/jobs/${id}`, data),
    delete: (id: string | number) => api.delete(`/jobs/${id}`),
    getMyJobs: () => api.get('/my-jobs'),

    getPendingJobs: () => api.get('/admin/jobs/pending'),
    approveJob: (id: string | number) => api.post(`/admin/jobs/${id}/approve`),
    rejectJob: (id: string | number, reason?: string) => api.post(`/admin/jobs/${id}/reject`, { rejection_reason: reason }),
    forceExpire: () => api.post('/admin/jobs/force-expire'),
};

// ============================================
// API CANDIDATES
// ============================================
export const candidatesAPI = {
    getAll: (params?: any) => api.get('/candidates', { params }),
    getById: (id: string | number) => api.get(`/candidates/${id}`),
    getMyProfile: () => api.get('/my-candidate-profile'),
    updateMyProfile: (data: any) => api.put('/my-candidate-profile', data),
    uploadPhoto: (formData: FormData) => api.post('/candidate/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    uploadCV: (formData: FormData) => api.post('/candidate/upload-cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    downloadCV: () => api.get('/candidate/download-cv'),
    deleteCV: () => api.delete('/candidate/delete-cv'),
};

// ============================================
// API RECRUITERS
// ============================================
export const recruitersAPI = {
    getMyProfile: () => api.get('/my-recruiter-profile'),
    updateMyProfile: (data: any) => api.put('/my-recruiter-profile', data),
    uploadLogo: (formData: FormData) => api.post('/recruiter/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

// ============================================
// API EVENTS
// ============================================
export const eventsAPI = {
    getAll: (params?: any) => api.get('/events', { params }),
    getById: (id: string | number) => api.get(`/events/${id}`),
    register: (id: string | number, data: { name: string; email: string; phone: string }) =>
        api.post(`/events/${id}/register`, data),

    create: (data: any) => api.post('/events', data),
    update: (id: string | number, data: any) => api.put(`/events/${id}`, data),
    delete: (id: string | number) => api.delete(`/events/${id}`),
};

// ============================================
// API CONTACT
// ============================================
export const contactAPI = {
    send: (data: { name: string; email: string; message: string }) => api.post('/contact', data),
    getAll: () => api.get('/contacts'),
};

// ============================================
// API AUTH
// ============================================
export const authAPI = {
    registerCandidate: (data: any) => api.post('/register/candidate', data),
    registerRecruiter: (data: any) => api.post('/register/recruiter', data),
    login: (data: { email: string; password: string }) => api.post('/login', data),
    logout: () => api.post('/logout'),
    me: () => api.get('/me'),
};

// ============================================
// API APPLICATIONS
// ============================================
export const applicationsAPI = {
    myApplications: () => api.get('/candidate/applications'),
    receivedApplications: () => api.get('/recruiter/applications'),
    updateStatus: (id: number, status: string, rejection_reason?: string) =>
        api.put(`/recruiter/applications/${id}`, { status, rejection_reason }),
};

// ============================================
// API SAVED JOBS
// ============================================
export const savedJobsAPI = {
    getAll: () => api.get('/candidate/saved-jobs'),
    save: (jobId: number) => api.post(`/candidate/saved-jobs/${jobId}`),
    remove: (savedJobId: number) => api.delete(`/candidate/saved-jobs/${savedJobId}`),
};

export default api;