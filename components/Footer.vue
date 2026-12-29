<script setup lang="ts">
    const { gaId } = useRuntimeConfig().public;
    const analyticsOn = String(gaId).startsWith('G-');
    const consent = useAnalyticsConsent();
</script>

<template>
    <footer class="footer">
        <div class="container">
            <h2 class="footer__title">Credits</h2>
            <p class="footer__credit">
                <a href="https://www.themoviedb.org" target="_blank" rel="noopener"><img src="~/assets/images/tmdb.svg" alt="The Movie Database" width="48" height="48"></a>
                <span>This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability comes from <a href="https://www.justwatch.com" target="_blank" rel="noopener">JustWatch</a>.</span>
            </p>
            <ClientOnly>
                <button v-if="analyticsOn && consent" type="button" class="footer__link" @click="consent = ''">Change analytics choice</button>
            </ClientOnly>
        </div>
    </footer>
    <ClientOnly>
        <section v-if="analyticsOn && !consent" class="consent" aria-label="Analytics">
            <p>Can we use Google Analytics cookies to see which parts of the site get used?</p>
            <div class="chips">
                <button type="button" class="button" @click="consent = 'yes'">Yes, that's fine</button>
                <button type="button" class="button button--ghost" @click="consent = 'no'">No thanks</button>
            </div>
        </section>
    </ClientOnly>
</template>

<style scoped>
    .footer {
        margin-top: 3rem;
        padding: 3rem 0;
        border-top: 1px solid var(--color-dark-grey);
        color: var(--color-muted);
    }

    .footer__title {
        font-size: 1.6rem;
        font-weight: 600;
    }

    .footer__credit {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        margin-top: 1rem;
        max-width: 70rem;
    }

    .footer__credit img {
        display: block;
    }

    .footer__link {
        margin-top: 1.5rem;
        padding: 0;
        border: none;
        background: none;
        color: inherit;
        text-decoration: underline;
        cursor: pointer;
    }

    .consent {
        position: fixed;
        right: 1.5rem;
        bottom: 1.5rem;
        left: 1.5rem;
        z-index: 20;
        max-width: 42rem;
        padding: 2rem;
        border-radius: 6px;
        border: 1px solid var(--color-light-grey);
        background-color: var(--color-dark-grey);
    }

    .consent p {
        margin-bottom: 1.5rem;
    }
</style>
