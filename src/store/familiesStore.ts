import { create } from 'zustand';
import { familiesService } from '../services/families.service';

interface Family {
    id: string; familyCode: string; headOfFamily: string;
    municipio: string; latitude?: number | null; longitude?: number | null;
    isActive: boolean; syncStatus: string; createdAt: string; updatedAt: string;
}

interface FamiliesState {
    families: Family[];
    currentFamily: Family | null;
    members: any[];
    isLoading: boolean;
    error: string | null;
    loadLocalFamilies: () => Promise<void>;
    loadFamilyById: (id: string) => Promise<void>;
    loadMembers: (familyId: string) => Promise<void>;
    createFamily: (data: any, isOnline: boolean) => Promise<Family | null>;
    addMember: (familyId: string, data: any, isOnline: boolean) => Promise<any>;
    clearError: () => void;
}

export const useFamiliesStore = create<FamiliesState>((set) => ({
    families: [], currentFamily: null, members: [],
    isLoading: false, error: null,

    loadLocalFamilies: async () => {
        set({ isLoading: true });
        try {
            const data = await familiesService.getLocalFamilies();
            set({ families: data as Family[], isLoading: false });
        } catch {
            set({ error: 'Error al cargar familias', isLoading: false });
        }
    },

    loadFamilyById: async (id) => {
        set({ isLoading: true });
        try {
            const family = await familiesService.getFamilyById(id);
            set({ currentFamily: family as Family, isLoading: false });
        } catch {
            set({ error: 'Error al cargar familia', isLoading: false });
        }
    },

    loadMembers: async (familyId) => {
        const members = await familiesService.getFamilyMembers(familyId);
        set({ members });
    },

    createFamily: async (data, isOnline) => {
        set({ isLoading: true, error: null });
        try {
            const family = await familiesService.createFamily(data, isOnline);
            set((s) => ({ families: [family as Family, ...s.families], isLoading: false }));
            return family as Family;
        } catch (e: any) {
            set({ error: e?.message || 'Error al crear familia', isLoading: false });
            return null;
        }
    },

    addMember: async (familyId, data, isOnline) => {
        set({ isLoading: true, error: null });
        try {
            const member = await familiesService.addMember(familyId, data, isOnline);
            set((s) => ({ members: [...s.members, member], isLoading: false }));
            return member;
        } catch (e: any) {
            set({ error: e?.message || 'Error al agregar miembro', isLoading: false });
            return null;
        }
    },

    clearError: () => set({ error: null }),
}));