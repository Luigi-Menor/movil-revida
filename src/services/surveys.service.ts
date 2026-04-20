import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/database';
import { surveyTemplates, surveyResponses, syncQueue } from '../db/schema';
import { generateId, generateClientId } from '../utils/crypto';
import { OPERATION_TYPES } from '../constants';
import apiClient from './api';

export const surveysService = {

    // ── Templates ────────────────────────────────────────────

    fetchAndCacheTemplates: async () => {
        const db = await getDatabase();
        const res = await apiClient.get('/surveys/templates');
        const now = new Date().toISOString();

        for (const t of res.data) {
            const exists = await db.select().from(surveyTemplates).where(eq(surveyTemplates.id, t.id));
            if (exists.length === 0) {
                await db.insert(surveyTemplates).values({
                    id: t.id, name: t.name, version: t.version,
                    fields: JSON.stringify(t.fields), isActive: t.isActive, cachedAt: now,
                });
            } else {
                await db.update(surveyTemplates).set({
                    name: t.name, version: t.version,
                    fields: JSON.stringify(t.fields), cachedAt: now,
                }).where(eq(surveyTemplates.id, t.id));
            }
        }
    },

    getLocalTemplates: async () => {
        const db = await getDatabase();
        const raw = await db.select().from(surveyTemplates).where(eq(surveyTemplates.isActive, true));
        return raw.map((t) => ({ ...t, fields: JSON.parse(t.fields) }));
    },

    // ── Respuestas ───────────────────────────────────────────

    createResponse: async (
        data: { familyId: string; templateId: string; templateName: string; answers: Record<string, any>; status: string },
        isOnline: boolean,
    ) => {
        const db = await getDatabase();
        const now = new Date().toISOString();

        if (isOnline) {
            const res = await apiClient.post('/surveys/responses', {
                familyId: data.familyId, templateId: data.templateId,
                answers: data.answers, status: data.status,
            });
            const server = res.data;
            await db.insert(surveyResponses).values({
                id: server.id, familyId: server.familyId, templateId: server.templateId,
                templateName: data.templateName, answers: JSON.stringify(server.answers),
                status: server.status, completedAt: server.completedAt,
                syncStatus: 'synced', createdAt: server.createdAt || now,
            });
            return server;
        }

        // ── Offline ──────────────────────────────────────────────
        const respId = generateId();
        const clientId = await generateClientId(OPERATION_TYPES.CREATE_SURVEY, `${data.familyId}-${now}`);

        await db.insert(surveyResponses).values({
            id: respId, familyId: data.familyId, templateId: data.templateId,
            templateName: data.templateName, answers: JSON.stringify(data.answers),
            status: data.status, completedAt: data.status === 'completed' ? now : null,
            syncStatus: 'pending', createdAt: now,
        });

        await db.insert(syncQueue).values({
            id: generateId(), operationType: OPERATION_TYPES.CREATE_SURVEY,
            payload: JSON.stringify({ ...data, respId }),
            clientTimestamp: now, clientId, status: 'pending', createdAt: now,
        });

        return { id: respId, ...data, syncStatus: 'pending', createdAt: now };
    },

    getFamilySurveys: async (familyId: string) => {
        const db = await getDatabase();
        const raw = await db.select().from(surveyResponses).where(eq(surveyResponses.familyId, familyId));
        return raw.map((r) => ({ ...r, answers: JSON.parse(r.answers) }));
    },
};