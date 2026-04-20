import { useEffect, useCallback } from 'react';
import { useNetwork } from './useNetwork';
import { syncService } from '../services/sync.service';
import { familiesService } from '../services/families.service';
import { surveysService } from '../services/surveys.service';
import { useSyncStore } from '../store/syncStore';

export const useSync = () => {
    const { isOnline } = useNetwork();
    const { setSyncing, setLastSync, setPendingCount, setError } = useSyncStore();

    const runSync = useCallback(async () => {
        if (!isOnline) return;
        setSyncing(true);
        setError(null);
        try {
            await syncService.syncPendingOperations();
            await familiesService.syncFromServer();
            await surveysService.fetchAndCacheTemplates();
            const count = await syncService.getPendingCount();
            setPendingCount(count);
            setLastSync(new Date().toISOString());
        } catch (e: any) {
            setError(e?.message || 'Error de sincronización');
        } finally {
            setSyncing(false);
        }
    }, [isOnline, setSyncing, setError, setPendingCount, setLastSync]);

    // Sincronización automática al recuperar red
    useEffect(() => {
        if (isOnline) runSync();
    }, [isOnline, runSync]);

    return { runSync };
};