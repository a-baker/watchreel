<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const description = 'Find something to watch tonight on the services you already have, and pick it together.';

    await useAsyncData('popular', async () => {
        if (!moviesStore.popularIds.length) await moviesStore.fetchPopularMovies();
        return true;
    }, { lazy: import.meta.client });
    if (!moviesStore.popularFailed) useEdgeCache();

    // 18 fills the grid next to the bigger first card
    const popular = computed(() => moviesStore.getPopularMovies.slice(0, 18));

    useSeoMeta({
        description,
        ogTitle: 'watchreel',
        ogDescription: description,
    });
</script>

<template>
    <div>
        <section class="tonight">
            <h1>What are we watching tonight?</h1>
            <NuxtLink class="button" to="/tonight">Pick three for me</NuxtLink>
        </section>
        <ErrorMessage v-if="moviesStore.popularFailed" @retry="moviesStore.fetchPopularMovies" />
        <CardList v-else :movies="popular" title="Popular right now" feature :eager="3" />
    </div>
</template>

<style scoped>
    .tonight {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1.4rem 2.4rem;
        padding-top: 2rem;
    }

    h1 {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(3.6rem, 5vw, 4.8rem);
        line-height: 1;
    }
</style>
