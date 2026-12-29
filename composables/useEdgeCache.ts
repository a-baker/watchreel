const DAY = 86400;

// Lets Netlify keep a page and reuse it instead of building it again, which costs a function call.
// "durable" shares the copy between all of Netlify's servers. Deploying clears it.
// Only call this once the page's data has loaded, so failures are never cached.
// Safe because server-rendered pages never contain anything about the visitor.
export const useEdgeCache = (seconds = DAY) => {
    if (import.meta.server) {
        useResponseHeader('Netlify-CDN-Cache-Control').value = `public, durable, s-maxage=${seconds}, stale-while-revalidate=${7 * DAY}`;
        // These pages ignore the query, so every version of the address can share one copy.
        // Netlify needs a name here: this is one that is never used.
        useResponseHeader('Netlify-Vary').value = 'query=unused';
    }
};
