// Forwards the TMDB requests this site makes, so the API token stays on the server.
const ALLOWED_PATHS = [
    /^search\/movie$/,
    /^genre\/movie\/list$/,
    /^discover\/movie$/,
    /^movie\/popular$/,
    /^movie\/\d+$/,
    /^person\/\d+$/,
    /^watch\/providers\/(movie|regions)$/,
];

export default defineEventHandler(async (event) => {
    const path = getRouterParam(event, 'path') || '';
    if (!ALLOWED_PATHS.some(allowed => allowed.test(path))) {
        throw createError({ statusCode: 404, statusMessage: 'Not found' });
    }

    const config = useRuntimeConfig(event);
    // The last two are the names earlier versions of the site used
    const token = config.tmdbToken || process.env.NUXT_PUBLIC_API_TOKEN || process.env.VUE_APP_TMDB_API_TOKEN;
    if (!token) console.error('No TMDB token is set. Add NUXT_TMDB_TOKEN to the environment.');

    try {
        const data = await $fetch(`${config.tmdbBase}/${path}`, {
            query: getQuery(event),
            headers: { Authorization: `Bearer ${token}` },
            timeout: 8000,
        });
        setHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600');
        return data;
    }
    catch (err: any) {
        const notFound = err?.response?.status === 404;
        if (!notFound) console.error(`TMDB request failed: ${path}`, err?.response?.status || err?.message);
        throw createError({
            statusCode: notFound ? 404 : 502,
            statusMessage: notFound ? 'Not found' : 'Movie data is unavailable',
        });
    }
});
