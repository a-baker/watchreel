<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const description = 'Find something to watch tonight on the services you already have, and pick it together.';

    useSeoMeta({
        description,
        ogTitle: 'watchreel',
        ogDescription: description,
    });
</script>

<template>
    <div class="home">
        <section class="tonight">
            <h1>What are we watching tonight?</h1>
            <p>Get three movies from the services you already have, then vote on them together.</p>
            <NuxtLink class="button" to="/tonight">Pick tonight's movie</NuxtLink>
        </section>
        <ErrorMessage v-if="moviesStore.popularFailed" @retry="moviesStore.fetchPopularMovies" />
        <CardList v-else :movies="moviesStore.getPopularMovies" title="Popular Movies"/>
    </div>
</template>

<style scoped>
    .tonight {
        display: grid;
        justify-items: start;
        gap: 1.5rem;
        padding: 3rem 0 1rem;
        font-size: 1.8rem;
    }

    h1 {
        font-size: 4rem;
        line-height: 1.1;
    }
</style>
