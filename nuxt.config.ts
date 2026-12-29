// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2026-12-01',
    devtools: { enabled: true },
    app: {
        head: {
            htmlAttrs: { lang: 'en' },
            link: [
                { rel: 'icon', href: '/favicon.ico' },
                { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
                { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
                { rel: 'manifest', href: '/site.webmanifest' },
                { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@300;400;600&display=swap' },
            ],
        },
    },
    css: ['~/assets/css/main.css'],
    runtimeConfig: {
        // Set with NUXT_TMDB_TOKEN. Private: only the server reads it.
        tmdbToken: '',
        tmdbBase: 'https://api.themoviedb.org/3',
        public: {
            // Set with NUXT_PUBLIC_GA_ID
            gaId: '',
        },
    },
    routeRules: {
        // These pages depend on what is saved in the visitor's browser
        '/reel': { ssr: false },
        '/tonight': { ssr: false },
        '/watchlist': { redirect: { to: '/reel', statusCode: 301 } },
    },
    modules: [
        '@pinia/nuxt',
    ],
});
