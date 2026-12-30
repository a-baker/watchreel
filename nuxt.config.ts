import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2026-12-01',
    devtools: { enabled: true },
    app: {
        head: {
            htmlAttrs: { lang: 'en' },
            // Shown until a page built in the browser sets its own
            title: 'watchreel',
            meta: [{ name: 'theme-color', content: '#090a0b' }],
            link: [
                { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
                { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
                { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
                { rel: 'manifest', href: '/site.webmanifest' },
                { rel: 'preconnect', href: 'https://image.tmdb.org' },
            ],
        },
    },
    css: [
        '@fontsource-variable/big-shoulders/wght.css',
        '@fontsource-variable/source-sans-3/wght.css',
        '~/assets/css/main.css',
    ],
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
        // Built in the visitor's browser, so opening them doesn't run the Netlify function, which has a
        // monthly limit. netlify.toml sends these addresses to the static 200.html, so keep the two in step.
        '/movie/**': { ssr: false },
        '/person/**': { ssr: false },
        '/list': { ssr: false },
        '/reel': { ssr: false },
        '/services': { ssr: false },
        '/watchlist': { redirect: { to: '/reel', statusCode: 301 } },
    },
    // Shown while a page built in the browser loads
    spaLoadingTemplate: 'assets/loading.html',
    nitro: {
        prerender: { routes: ['/200.html', '/404.html'] },
    },
    hooks: {
        // Nuxt sends every address to the Netlify function. Only the home page and the API need it.
        'nitro:init': (nitro) => {
            if (nitro.options.preset !== 'netlify') return;
            nitro.hooks.hook('compiled', async () => {
                const file = join(nitro.options.output.dir, 'server/server.mjs');
                const before = await readFile(file, 'utf8');
                const after = before.replace('path: "/*"', 'path: ["/", "/api/*"]');
                // Stop the build, because running the function for every address would use up the limit
                if (after === before) throw new Error('Could not limit which addresses run the Netlify function');
                await writeFile(file, after);
            });
        },
    },
    modules: [
        '@pinia/nuxt',
    ],
});
