export default defineNuxtPlugin(() => {
    try {
        migrateWatchList(window.localStorage);
    }
    catch {
        // Reading window.localStorage throws when the browser blocks storage
    }
});
