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
            <h1 class="page-title">What are we watching tonight?</h1>
            <p>Pick a mood and get three movies from the services you have.</p>
            <MoodTiles />
        </section>
        <ErrorMessage v-if="moviesStore.popularFailed" @retry="moviesStore.fetchPopularMovies" />
        <CardList v-else :movies="popular" title="Popular right now" feature :eager="3" />
    </div>
</template>

<style scoped>
    .tonight {
        padding-bottom: 1.6rem;
    }

    .page-title {
        margin-bottom: 1.4rem;
    }

    p {
        margin-bottom: 2rem;
        font-size: 1.9rem;
    }
</style>
