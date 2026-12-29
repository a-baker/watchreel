<script setup lang="ts">
    const props = defineProps<{ error: any }>();
    const notFound = computed(() => props.error?.statusCode === 404);
    useHead({ title: () => notFound.value ? 'Not found' : 'Something went wrong' });

    const retry = () => window.location.reload();
</script>

<template>
    <main class="container error">
        <h1 class="page-title">{{ notFound ? 'This scene was cut' : 'We couldn\'t load this page' }}</h1>
        <p>{{ notFound ? 'We couldn\'t find that page. The link may be wrong, or the movie may have been removed.' : 'The movie data may be unavailable for a moment.' }}</p>
        <div class="chips">
            <button v-if="!notFound" type="button" class="button" @click="retry">Try again</button>
            <button type="button" class="button" @click="clearError({ redirect: '/' })">Go to popular movies</button>
        </div>
    </main>
</template>

<style scoped>
    .error {
        display: grid;
        justify-items: start;
        gap: 2rem;
        padding-top: 6rem;
        font-size: 1.8rem;
    }

    .page-title {
        margin: 0;
    }
</style>
