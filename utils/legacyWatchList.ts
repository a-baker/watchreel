// The first version of the site saved the watch list as { watchList: [ids] } under "state".
// Copies it to "reel" once, and leaves the original in place.
export const migrateWatchList = (storage: Storage) => {
    try {
        if (storage.getItem('reel') !== null) return;
        const { watchList } = JSON.parse(storage.getItem('state') || '{}');
        if (!Array.isArray(watchList)) return;
        const ids = [...new Set(watchList.map(Number).filter(Boolean))];
        if (ids.length) storage.setItem('reel', JSON.stringify(ids));
    }
    catch {
        // Unreadable or blocked storage: start with an empty list
    }
};
