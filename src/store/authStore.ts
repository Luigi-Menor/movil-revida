import { create } from 'zustand';
import { authService, User } from '../services/auth.service';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    loadStoredUser: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const { user } = await authService.login(email, password);
            set({ user, isAuthenticated: true, isLoading: false });
            return true;
        } catch (e: any) {
            set({ error: e?.response?.data?.message || 'Error al iniciar sesión', isLoading: false });
            return false;
        }
    },

    logout: async () => {
        await authService.logout();
        set({ user: null, isAuthenticated: false });
    },

    loadStoredUser: async () => {
        const user = await authService.getStoredUser();
        const isAuthenticated = await authService.isAuthenticated();
        set({ user, isAuthenticated });
    },

    clearError: () => set({ error: null }),
}));