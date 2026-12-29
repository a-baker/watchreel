<script setup lang="ts">
    definePageMeta({
        validate: route => /^\d+$/.test(String(route.params.id)),
    });

    const moviesStore = useMoviesStore();
    const route = useRoute();
    const id = String(route.params.id);

    const { error } = await useAsyncData(`movie-${id}`, async () => {
        await moviesStore.fetchMovieDetails(id);
        return true;
    });
    if (error.value) {
        throw createError({ statusCode: error.value.statusCode === 404 ? 404 : 502, fatal: true });
    }

    const movie = computed(() => moviesStore.getMovie(id));
    const onReel = computed(() => moviesStore.reel.includes(movie.value.id));
    const facts = computed(() => [formatRuntime(movie.value.runtime), movie.value.tagline].filter(Boolean).join(' · '));

    const title = computed(() => {
        const year = movie.value.release_date?.split('-')[0];
        return year ? `${movie.value.title} (${year})` : movie.value.title;
    });
    const image = computed(() => movie.value.backdrop_path ? imageUrl('backdrop', 'l', movie.value.backdrop_path) : undefined);

    useSeoMeta({
        title,
        description: () => movie.value.overview,
        ogTitle: title,
        ogDescription: () => movie.value.overview,
        ogImage: image,
        ogType: 'video.movie',
        twitterCard: 'summary_large_image',
    });
</script>

<template>
    <div class="movie">
        <Card :movie="movie" :header="true">
            <p v-if="facts" class="facts">{{ facts }}</p>
            <div class="movie__actions">
                <a v-if="movie.trailer" class="button" :href="'https://www.youtube.com/watch?v=' + movie.trailer" target="_blank" rel="noopener">Watch trailer</a>
                <ClientOnly><MovieActions :movie="movie" /></ClientOnly>
            </div>
        </Card>
        <ClientOnly>
            <button type="button" @click="moviesStore.toggleOnReel(movie.id)" :class="{ 'add-button': true, 'add-button--added': onReel }">
                <span class="visually-hidden">{{ onReel ? 'Remove from' : 'Add to' }} my reel</span>
            </button>
            <WhereToWatch :movie="movie" />
        </ClientOnly>
        <CastList v-if="movie.cast?.length" :cast="movie.cast" />
        <CardList v-if="movie.similar?.length" :movies="movie.similar" :title="'Similar to ' + movie.title" />
    </div>
</template>

<style scoped>
    .movie {
        margin-top: 3rem;
        position: relative;
    }

    .facts {
        margin-bottom: 1.5rem;
    }

    .movie__actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.8rem;
    }

    .add-button {
        width: 5rem;
        height: 5rem;
        padding: 0;
        border: none;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 50%;
        cursor: pointer;
        position: absolute;
        top: 1.5rem;
        right: 1.5rem;
    }

    .add-button:hover, .add-button:focus {
        background-color: rgba(0, 0, 0, 0.6);
    }

    .add-button::after {
        content: '';
        display: block;
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url('~/assets/images/icons/plus.svg') no-repeat center / 3rem auto;
    }

    .add-button--added::after {
        animation: addToList 0.25s ease-in-out forwards;
    }

    @keyframes addToList {
        49.9% {
            transform: scaleY(0);
            background-image: url('~/assets/images/icons/plus.svg');
        }
        
        50%, 100% {
            background-image: url('~/assets/images/icons/eye.svg');
        }
        
        100% {
            transform: scaleY(1);
        }
    }
</style>
