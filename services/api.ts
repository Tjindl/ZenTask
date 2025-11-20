import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: async (name: string, email: string, password: string) => {
        const response = await api.post('/auth/register', { name, email, password });
        return response.data;
    },
    login: async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },
    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },
};

export interface Subtask {
    _id?: string;
    title: string;
    completed: boolean;
}

export interface Task {
    _id: string;
    title: string;
    description?: string;
    completed: boolean;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    category: string;
    dueDate?: string;
    tags?: string[];
    subtasks?: Subtask[];
    createdAt: string;
    updatedAt: string;
}

export interface TaskStats {
    total: number;
    completed: number;
    pending: number;
    byPriority: {
        urgent: number;
        high: number;
        medium: number;
        low: number;
    };
    byCategory: Record<string, number>;
    overdue: number;
    dueToday: number;
    dueThisWeek: number;
}

// Tasks API
export const tasksAPI = {
    getTasks: async (params?: {
        completed?: boolean;
        priority?: string;
        category?: string;
        search?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    }) => {
        const response = await api.get('/tasks', { params });
        return response.data as Task[];
    },
    getStats: async () => {
        const response = await api.get('/tasks/stats');
        return response.data as TaskStats;
    },
    getTask: async (id: string) => {
        const response = await api.get(`/tasks/${id}`);
        return response.data as Task;
    },
    createTask: async (taskData: Partial<Task>) => {
        const response = await api.post('/tasks', taskData);
        return response.data as Task;
    },
    updateTask: async (id: string, updates: Partial<Task>) => {
        const response = await api.put(`/tasks/${id}`, updates);
        return response.data as Task;
    },
    deleteTask: async (id: string) => {
        const response = await api.delete(`/tasks/${id}`);
        return response.data;
    },
    bulkUpdate: async (taskIds: string[], updates: Partial<Task>) => {
        const response = await api.patch('/tasks/bulk', { taskIds, updates });
        return response.data;
    },
};

export default api;
