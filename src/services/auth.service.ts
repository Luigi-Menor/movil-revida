import apiClient from './api';
import * as SecureStore from 'expo-secure-store';
import { TOKEN_KEYS } from '../constants';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    territory?: string;
}

export const authService = {
    login: async (email: string, password: string) => {
        const response = await apiClient.post('/auth/login', { email, password });
        const { accessToken, user } = response.data;
        await SecureStore.setItemAsync(TOKEN_KEYS.ACCESS, accessToken);
        await SecureStore.setItemAsync(TOKEN_KEYS.USER, JSON.stringify(user));
        return { user, accessToken };
    },

    logout: async () => {
        await SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS);
        await SecureStore.deleteItemAsync(TOKEN_KEYS.USER);
    },

    getStoredUser: async (): Promise<User | null> => {
        const raw = await SecureStore.getItemAsync(TOKEN_KEYS.USER);
        return raw ? JSON.parse(raw) : null;
    },

    isAuthenticated: async (): Promise<boolean> => {
        const token = await SecureStore.getItemAsync(TOKEN_KEYS.ACCESS);
        return !!token;
    },
};