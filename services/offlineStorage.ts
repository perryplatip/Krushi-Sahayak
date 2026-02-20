import { openDB, DBSchema } from 'idb';

export interface UserProfile {
    id?: string; // Clerk ID or 'current-user'
    name?: string;
    aadhaarNumber?: string;
    language?: string;
    age?: number;
    gender?: string;
    landSize?: number;
    income?: number;
    state?: string;
    district?: string;
    village?: string;
    caste?: string;
    crops?: string[];
}

interface Scheme {
    id: string;
    name: string;
    benefit: string;
    description: string;
    rules: any;
}

interface Application {
    id: string;
    schemeId: string;
    status: 'pending' | 'synced';
    timestamp: number;
}

export interface OfflineDB extends DBSchema {
    user: {
        key: string;
        value: UserProfile;
    };
    schemes: {
        key: string;
        value: Scheme;
    };
    applications: {
        key: string;
        value: Application;
    };
    syncQueue: {
        key: number;
        value: { api: string; data: any; method: string; timestamp: number };
        indexes: { 'by-method': string };
    }
}

const DB_NAME = 'agri-assistant-db';
const DB_VERSION = 1;

export const initDB = async () => {
    return openDB<OfflineDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('schemes')) {
                db.createObjectStore('schemes', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('applications')) {
                db.createObjectStore('applications', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('syncQueue')) {
                const store = db.createObjectStore('syncQueue', { keyPath: 'timestamp' });
                store.createIndex('by-method', 'method');
            }
        },
    });
};

export const saveUserProfile = async (profile: UserProfile) => {
    const db = await initDB();
    return db.put('user', { ...profile, id: 'current-user' });
};

export const getUserProfile = async () => {
    const db = await initDB();
    return db.get('user', 'current-user');
};

export const saveSchemes = async (schemes: Scheme[]) => {
    const db = await initDB();
    const tx = db.transaction('schemes', 'readwrite');
    await Promise.all(schemes.map(s => tx.store.put(s)));
    await tx.done;
};

export const getSchemes = async () => {
    const db = await initDB();
    return db.getAll('schemes');
};

export const queueSync = async (api: string, data: any, method: string = 'POST') => {
    const db = await initDB();
    const timestamp = Date.now();
    await db.put('syncQueue', { api, data, method, timestamp });
};

export const clearOfflineData = async () => {
    const db = await initDB();
    await db.delete('user', 'current-user');
    // We retain applications/syncQueue to avoid data loss, just clearing the active session
};
