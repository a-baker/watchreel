<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const description = 'Browse popular movies, find out where to watch it, and keep a reel of movies to watch.';

    await useAsyncData('popular', async () => {
        if (!moviesStore.popularIds.length) await moviesStore.fetchPopularMovies();
        return true;
    }, { lazy: import.meta.client });
    if (!moviesStore.popularFailed) useEdgeCache(3600);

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
        <ErrorMessage v-if="moviesStore.popularFailed" @retry="moviesStore.fetchPopularMovies" />
        <CardList v-else :movies="popular" title="Popular right now" heading-level="h1" feature :eager="3" />
    </div>
</template>
