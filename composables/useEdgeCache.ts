// Lets Netlify serve a page from its edge for an hour, then refresh it in the background.
// Only call this once the page's data has loaded, so failures are never cached.
// Safe because server-rendered pages never contain anything about the visitor.
export const useEdgeCache = () => {
    if (import.meta.server) {
        useResponseHeader('Netlify-CDN-Cache-Control').value = 'public, s-maxage=3600, stale-while-revalidate=86400';
    }
};
