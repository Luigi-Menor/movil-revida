import { eq, and } from 'drizzle-orm';
import { getDatabase } from '../db/database';
import { syncQueue, families, familyMembers, surveyResponses } from '../db/schema';
import { OPERATION_TYPES } from '../constants';
import apiClient from './api';

export const syncService = {

    getPendingCount: async (): Promise<number> => {
        const db = await getDatabase();
        const pending = await db
            .select()
            .from(syncQueue)
            .where(eq(syncQueue.status, 'pending'));
        return pending.length;
    },

    syncPendingOperations: async (): Promise<void> => {
        const db = await getDatabase();
        const pending = await db
            .select()
            .from(syncQueue)
            .where(eq(syncQueue.status, 'pending'));

        for (const op of pending) {
            try {
                const payload = JSON.parse(op.payload);

                if (op.operationType === OPERATION_TYPES.CREATE_FAMILY) {
                    const { tempId, ...data } = payload;
                    const res = await apiClient.post('/families', data);
                    const server = res.data;

                    // Actualizar registro local con datos del servidor
                    await db.update(families).set({
                        id: server.id,
                        familyCode: server.familyCode,
                        syncStatus: 'synced',
                        updatedAt: server.updatedAt,
                    }).where(eq(families.id, tempId));

                } else if (op.operationType === OPERATION_TYPES.ADD_MEMBER) {
                    const { familyId, memberId, ...data } = payload;
                    const res = await apiClient.post(`/families/${familyId}/members`, data);
                    const server = res.data;

                    await db.update(familyMembers).set({
                        id: server.id,
                        syncStatus: 'synced',
                    }).where(eq(familyMembers.id, memberId));

                } else if (op.operationType === OPERATION_TYPES.CREATE_SURVEY) {
                    const { respId, ...data } = payload;
                    const res = await apiClient.post('/surveys/responses', {
                        familyId: data.familyId,
                        templateId: data.templateId,
                        answers: data.answers,
                        status: data.status,
                    });
                    const server = res.data;

                    await db.update(surveyResponses).set({
                        id: server.id,
                        syncStatus: 'synced',
                    }).where(eq(surveyResponses.id, respId));
                }

                // Marcar operación como completada
                await db.update(syncQueue).set({
                    status: 'completed',
                }).where(eq(syncQueue.id, op.id));

            } catch (e: any) {
                const retries = (op.retries ?? 0) + 1;
                await db.update(syncQueue).set({
                    retries,
                    errorMessage: e?.message || 'Error desconocido',
                    status: retries >= 5 ? 'failed' : 'pending',
                }).where(eq(syncQueue.id, op.id));
            }
        }
    },
};
