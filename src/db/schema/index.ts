import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const families = sqliteTable('families', {
    id: text('id').primaryKey(),
    familyCode: text('family_code').unique(),
    headOfFamily: text('head_of_family').notNull(),
    municipio: text('municipio').notNull(),
    latitude: real('latitude'),
    longitude: real('longitude'),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    syncStatus: text('sync_status').default('synced'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

export const familyMembers = sqliteTable('family_members', {
    id: text('id').primaryKey(),
    familyId: text('family_id').notNull(),
    fullName: text('full_name').notNull(),
    cedulaHash: text('cedula_hash').notNull(),
    relationship: text('relationship').notNull(),
    age: integer('age'),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    syncStatus: text('sync_status').default('synced'),
    createdAt: text('created_at').notNull(),
});

export const surveyResponses = sqliteTable('survey_responses', {
    id: text('id').primaryKey(),
    familyId: text('family_id').notNull(),
    templateId: text('template_id').notNull(),
    templateName: text('template_name'),
    answers: text('answers').notNull(),
    status: text('status').default('draft'),
    completedAt: text('completed_at'),
    syncStatus: text('sync_status').default('synced'),
    createdAt: text('created_at').notNull(),
});

export const surveyTemplates = sqliteTable('survey_templates', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    version: integer('version').default(1),
    fields: text('fields').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    cachedAt: text('cached_at').notNull(),
});

export const syncQueue = sqliteTable('sync_queue', {
    id: text('id').primaryKey(),
    operationType: text('operation_type').notNull(),
    payload: text('payload').notNull(),
    clientTimestamp: text('client_timestamp').notNull(),
    clientId: text('client_id').notNull().unique(),
    retries: integer('retries').default(0),
    status: text('status').default('pending'),
    errorMessage: text('error_message'),
    createdAt: text('created_at').notNull(),
});