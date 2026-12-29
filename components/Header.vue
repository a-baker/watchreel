<script setup lang="ts">
    const moviesStore = useMoviesStore();
</script>

<template>
    <header class="header">
        <div class="header__bar">
            <nav class="header__nav" aria-label="Main">
                <NuxtLink class="header__name" to="/"><ReelMark />watchreel</NuxtLink>
                <NuxtLink class="header__link" to="/tonight"><span class="header__text">Tonight</span></NuxtLink>
                <NuxtLink class="header__link" to="/reel">
                    <span class="header__text">My Reel</span>
                    <ClientOnly>
                        <span v-if="moviesStore.reel.length" class="header__count">{{ moviesStore.reel.length }}</span>
                    </ClientOnly>
                </NuxtLink>
            </nav>
        </div>
        <div class="header__search"><Search /></div>
    </header>
</template>

<style scoped>
    /* On phones the links stay put and the search box scrolls away */
    .header {
        display: contents;
    }

    .header__bar {
        position: sticky;
        top: 0;
        z-index: 10;
        padding: 0 1.6rem;
        background-color: var(--color-black);
    }

    .header__nav {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        height: 5.6rem;
    }

    .header__name {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        margin-right: auto;
        color: var(--color-brand);
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 3rem;
        line-height: 1;
        text-decoration: none;
    }

    .header__name svg {
        width: 2.6rem;
        height: 2.6rem;
    }

    .header__link {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        height: 4.4rem;
        padding: 0 0.8rem;
        color: var(--color-white);
        font-size: 1.7rem;
        font-weight: 600;
        text-decoration: none;
        white-space: nowrap;
    }

    .header__link:hover,
    .header__link.router-link-active {
        color: var(--color-brand);
    }

    .router-link-active .header__text {
        text-decoration: underline;
        text-decoration-thickness: 3px;
        text-underline-offset: 0.6rem;
    }

    .header__count {
        min-width: 2.2rem;
        padding: 0 0.6rem;
        border-radius: 1.1rem;
        background-color: var(--color-brand);
        color: var(--color-black);
        font-size: 1.4rem;
        line-height: 2.2rem;
        text-align: center;
    }

    .header__search {
        position: relative;
        z-index: 9;
        padding: 0.4rem 1.6rem 1rem;
    }

    @media all and (min-width: 48em) {
        .header {
            position: sticky;
            top: 0;
            z-index: 10;
            display: grid;
            grid-template-columns: 1fr minmax(24rem, 36rem);
            align-items: center;
            gap: 2.4rem;
            max-width: 128.2rem;
            margin: 0 auto;
            padding: 0 1.6rem;
        }

        /* carries the bar's colour to the edges of the window */
        .header::before {
            content: '';
            position: absolute;
            inset: 0 calc(50% - 50vw);
            z-index: -1;
            background-color: var(--color-black);
        }

        .header__bar {
            position: static;
            padding: 0;
        }

        .header__nav {
            gap: 1.2rem;
            height: 7.2rem;
        }

        .header__name {
            margin-right: 1.6rem;
        }

        .header__search {
            padding: 0;
        }
    }
</style>
