<script setup lang="ts">
    useHead({
        titleTemplate: (titleChunk?: string | null) => {
            return titleChunk ? `${titleChunk} - watchreel` : 'watchreel';
        }
    });

    const moviesStore = useMoviesStore();

    await useAsyncData('genres-and-popular', async () => {
        await Promise.all([moviesStore.fetchGenres(), moviesStore.fetchPopularMovies()]);
        return true;
    });
</script>

<template>
    <Header/>
    <main class="container">
        <NuxtPage/>
    </main>
    <Footer/>
</template>
