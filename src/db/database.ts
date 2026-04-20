import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from './schema';
import { DB_NAME } from '../constants';

let _db: ReturnType<typeof drizzle> | null = null;

export const getDatabase = async () => {
    if (_db) return _db;

    const sqlite = await SQLite.openDatabaseAsync(DB_NAME);

    // Crear tablas si no existen
    await sqlite.execAsync(`
        CREATE TABLE IF NOT EXISTS families (
            id TEXT PRIMARY KEY,
            family_code TEXT UNIQUE,
            head_of_family TEXT NOT NULL,
            municipio TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'synced',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS family_members (
            id TEXT PRIMARY KEY,
            family_id TEXT NOT NULL,
            full_name TEXT NOT NULL,
            cedula_hash TEXT NOT NULL,
            relationship TEXT NOT NULL,
            age INTEGER,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'synced',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS survey_responses (
            id TEXT PRIMARY KEY,
            family_id TEXT NOT NULL,
            template_id TEXT NOT NULL,
            template_name TEXT,
            answers TEXT NOT NULL,
            status TEXT DEFAULT 'draft',
            completed_at TEXT,
            sync_status TEXT DEFAULT 'synced',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS survey_templates (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            version INTEGER DEFAULT 1,
            fields TEXT NOT NULL,
            is_active INTEGER DEFAULT 1,
            cached_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sync_queue (
            id TEXT PRIMARY KEY,
            operation_type TEXT NOT NULL,
            payload TEXT NOT NULL,
            client_timestamp TEXT NOT NULL,
            client_id TEXT NOT NULL UNIQUE,
            retries INTEGER DEFAULT 0,
            status TEXT DEFAULT 'pending',
            error_message TEXT,
            created_at TEXT NOT NULL
        );
    `);

    _db = drizzle(sqlite, { schema });
    return _db;
};
