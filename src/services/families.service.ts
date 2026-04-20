import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/database';
import { families, familyMembers, syncQueue } from '../db/schema';
import { generateId, generateClientId, hashCedula } from '../utils/crypto';
import { OPERATION_TYPES } from '../constants';
import apiClient from './api';

export const familiesService = {

    createFamily: async (
        data: { headOfFamily: string; municipio: string; latitude?: number; longitude?: number },
        isOnline: boolean,
    ) => {
        const db = await getDatabase();
        const now = new Date().toISOString();

        if (isOnline) {
            const res = await apiClient.post('/families', data);
            const server = res.data;
            await db.insert(families).values({
                id: server.id, familyCode: server.familyCode,
                headOfFamily: server.headOfFamily, municipio: server.municipio,
                latitude: server.latitude, longitude: server.longitude,
                isActive: true, syncStatus: 'synced',
                createdAt: server.createdAt, updatedAt: server.updatedAt,
            });
            return server;
        }

        // ── Modo offline ──────────────────────────────────────────
        const tempId = generateId();
        const clientId = await generateClientId(OPERATION_TYPES.CREATE_FAMILY, JSON.stringify(data));

        await db.insert(families).values({
            id: tempId, familyCode: `TEMP-${tempId.substring(0, 8)}`,
            headOfFamily: data.headOfFamily, municipio: data.municipio,
            latitude: data.latitude, longitude: data.longitude,
            isActive: true, syncStatus: 'pending',
            createdAt: now, updatedAt: now,
        });

        await db.insert(syncQueue).values({
            id: generateId(), operationType: OPERATION_TYPES.CREATE_FAMILY,
            payload: JSON.stringify({ ...data, tempId }),
            clientTimestamp: now, clientId, status: 'pending', createdAt: now,
        });

        return {
            id: tempId, familyCode: `TEMP-${tempId.substring(0, 8)}`,
            ...data, isActive: true, syncStatus: 'pending',
            createdAt: now, updatedAt: now,
        };
    },

    getLocalFamilies: async () => {
        const db = await getDatabase();
        return db.select().from(families).where(eq(families.isActive, true));
    },

    getFamilyById: async (id: string) => {
        const db = await getDatabase();
        const res = await db.select().from(families).where(eq(families.id, id));
        return res[0] || null;
    },

    getFamilyMembers: async (familyId: string) => {
        const db = await getDatabase();
        return db.select().from(familyMembers).where(eq(familyMembers.familyId, familyId));
    },

    addMember: async (
        familyId: string,
        data: { fullName: string; cedula: string; relationship: string; age?: number },
        isOnline: boolean,
    ) => {
        const db = await getDatabase();
        const now = new Date().toISOString();
        const cedulaHash = await hashCedula(data.cedula);
        const memberId = generateId();

        if (isOnline) {
            const res = await apiClient.post(`/families/${familyId}/members`, data);
            const server = res.data;
            await db.insert(familyMembers).values({
                id: server.id, familyId,
                fullName: server.fullName, cedulaHash: server.cedulaHash,
                relationship: server.relationship, age: server.age,
                isActive: true, syncStatus: 'synced', createdAt: now,
            });
            return server;
        }

        const clientId = await generateClientId(OPERATION_TYPES.ADD_MEMBER, `${familyId}-${cedulaHash}`);
        await db.insert(familyMembers).values({
            id: memberId, familyId, fullName: data.fullName, cedulaHash,
            relationship: data.relationship, age: data.age,
            isActive: true, syncStatus: 'pending', createdAt: now,
        });
        await db.insert(syncQueue).values({
            id: generateId(), operationType: OPERATION_TYPES.ADD_MEMBER,
            payload: JSON.stringify({ familyId, ...data, memberId }),
            clientTimestamp: now, clientId, status: 'pending', createdAt: now,
        });

        return {
            id: memberId, familyId, fullName: data.fullName, cedulaHash,
            relationship: data.relationship, age: data.age,
            syncStatus: 'pending', createdAt: now
        };
    },

    syncFromServer: async () => {
        const db = await getDatabase();
        const res = await apiClient.get('/families', { params: { skip: 0, take: 200 } });

        for (const f of res.data.data) {
            const exists = await db.select().from(families).where(eq(families.id, f.id));
            if (exists.length === 0) {
                await db.insert(families).values({
                    id: f.id, familyCode: f.familyCode, headOfFamily: f.headOfFamily,
                    municipio: f.municipio, latitude: f.latitude, longitude: f.longitude,
                    isActive: f.isActive, syncStatus: 'synced',
                    createdAt: f.createdAt, updatedAt: f.updatedAt,
                });
            } else {
                await db.update(families).set({
                    familyCode: f.familyCode, headOfFamily: f.headOfFamily,
                    municipio: f.municipio, syncStatus: 'synced', updatedAt: f.updatedAt,
                }).where(eq(families.id, f.id));
            }
        }
    },
};