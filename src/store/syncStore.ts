import { create } from 'zustand';

interface SyncState {
    isSyncing: boolean;
    lastSync: string | null;
    pendingCount: number;
    error: string | null;
    setSyncing: (v: boolean) => void;
    setLastSync: (v: string) => void;
    setPendingCount: (v: number) => void;
    setError: (v: string | null) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
    isSyncing: false,
    lastSync: null,
    pendingCount: 0,
    error: null,
    setSyncing: (isSyncing) => set({ isSyncing }),
    setLastSync: (lastSync) => set({ lastSync }),
    setPendingCount: (pendingCount) => set({ pendingCount }),
    setError: (error) => set({ error }),
}));