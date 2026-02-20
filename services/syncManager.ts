import { initDB } from './offlineStorage';

export const syncData = async () => {
    if (!navigator.onLine) {
        console.log('Offline: Skipping sync');
        return;
    }

    console.log('Online: Starting sync...');
    const db = await initDB();
    const queue = await db.getAll('syncQueue');

    if (queue.length === 0) {
        console.log('Sync Queue empty');
        return;
    }

    for (const item of queue) {
        try {
            const response = await fetch(item.api, {
                method: item.method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item.data),
            });

            if (response.ok) {
                console.log(`Synced item ${item.timestamp}`);
                await db.delete('syncQueue', item.timestamp);
            } else {
                console.error(`Failed to sync item ${item.timestamp}: ${response.statusText}`);
            }
        } catch (error) {
            console.error(`Error syncing item ${item.timestamp}:`, error);
        }
    }
};

// Auto-sync when online
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
        syncData();
    });
}
