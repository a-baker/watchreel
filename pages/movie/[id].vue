<script setup lang="ts">
    definePageMeta({
        validate: route => /^\d+$/.test(String(route.params.id)),
    });

    const moviesStore = useMoviesStore();
    const route = useRoute();
    const id = String(route.params.id);

    // Coming from a card we already have the title and art, so show those while the rest loads
    const lazy = import.meta.client && !!moviesStore.getMovie(id);
    const { error, refresh } = await useAsyncData(`movie-${id}`, async () => {
        await moviesStore.fetchMovieDetails(id);
        return true;
    }, { lazy });
    if (error.value && !moviesStore.getMovie(id)) {
        throw createError({ statusCode: error.value.statusCode === 404 ? 404 : 502, fatal: true });
    }
    useEdgeCache();

    const movie = computed(() => moviesStore.getMovie(id));
    const onReel = computed(() => moviesStore.reel.includes(movie.value.id));
    const year = computed(() => movie.value.release_date?.split('-')[0]);
    const stars = computed(() => movie.value.vote_average ? (movie.value.vote_average / 2).toFixed(1) : '');

    const title = computed(() => year.value ? `${movie.value.title} (${year.value})` : movie.value.title);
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
    <div :style="{ '--ink': movieInk(movie) }">
        <header class="hero">
            <img v-if="movie.backdrop_path" class="hero__art" :src="image" :srcset="imageSrcset('backdrop', movie.backdrop_path)" sizes="100vw" alt="" width="1280" height="720" fetchpriority="high">
            <div class="hero__content">
                <h1 class="hero__title">{{ movie.title }}</h1>
                <p v-if="movie.tagline" class="hero__tagline">{{ movie.tagline }}</p>
            </div>
        </header>

        <p class="stub">
            <span v-for="genre in genreNames(movie).slice(0, 3)" :key="genre">{{ genre }}</span>
            <span v-if="year">{{ year }}</span>
            <span v-if="movie.runtime">{{ formatRuntime(movie.runtime) }}</span>
            <span v-if="stars"><span aria-hidden="true">★ {{ stars }}</span><span class="visually-hidden">Rated {{ stars }} out of 5</span></span>
        </p>

        <div class="details">
            <div>
                <p class="overview">{{ movie.overview }}</p>
                <div class="actions">
                    <ClientOnly>
                        <button type="button" class="button" :aria-pressed="onReel" @click="moviesStore.toggleOnReel(movie.id)">{{ onReel ? '✓ On my reel' : 'Add to my reel' }}</button>
                        <MovieActions :movie="movie" />
                        <template #fallback><span class="button actions__placeholder">Add to my reel</span></template>
                    </ClientOnly>
                    <a v-if="movie.trailer" class="chip" :href="'https://www.youtube.com/watch?v=' + movie.trailer" target="_blank" rel="noopener">Watch trailer</a>
                </div>
            </div>
            <ErrorMessage v-if="error" message="We couldn't load the rest of this page." @retry="refresh()" />
            <ClientOnly v-else>
                <WhereToWatch :movie="movie" />
                <template #fallback><div class="details__placeholder" /></template>
            </ClientOnly>
        </div>

        <CastList v-if="movie.cast?.length" :cast="movie.cast" />
        <CardList v-if="movie.similar?.length" class="similar" :movies="movie.similar" :title="'More like ' + movie.title" />
    </div>
</template>

<style scoped>
    .hero {
        position: relative;
        display: flex;
        align-items: flex-end;
        min-height: clamp(24rem, 52vw, 62vh);
        margin: 0 calc(50% - 50vw);
        overflow: hidden;
        background: linear-gradient(160deg, color-mix(in srgb, var(--ink) 55%, #000), var(--color-black));
    }

    .hero__art {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 20%;
    }

    .hero::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(transparent 25%, rgba(9, 10, 11, 0.6) 65%, var(--color-black));
    }

    .hero__content {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 128.2rem;
        margin: 0 auto;
        padding: 8rem 1.6rem 2rem;
    }

    .hero__title {
        max-width: 18ch;
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(4.4rem, 9vw, 10rem);
        line-height: 0.92;
        text-wrap: balance;
        overflow-wrap: break-word;
    }

    .hero__tagline {
        margin-top: 1rem;
        font-size: 2rem;
    }

    /* the same ticket stub as on the cards */
    .stub {
        --hole: transparent 7.5px, #000 8px;

        display: flex;
        flex-wrap: wrap;
        gap: 0.2rem 2rem;
        padding: 1rem 2rem;
        border-radius: 6px;
        background-color: var(--ink);
        color: var(--color-black);
        font-size: 1.8rem;
        font-weight: 600;
        -webkit-mask-image: radial-gradient(circle at 0 50%, var(--hole)), radial-gradient(circle at 100% 50%, var(--hole));
        mask-image: radial-gradient(circle at 0 50%, var(--hole)), radial-gradient(circle at 100% 50%, var(--hole));
        -webkit-mask-composite: source-in;
        mask-composite: intersect;
    }

    .details {
        display: grid;
        gap: 3.2rem;
        padding: 2.4rem 0 1rem;
    }

    .overview {
        max-width: 65ch;
        margin-bottom: 2.4rem;
        font-size: 1.9rem;
        line-height: 1.5;
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.8rem;
    }

    .actions__placeholder {
        visibility: hidden;
    }

    .details__placeholder {
        min-height: 20rem;
    }

    .similar {
        padding-top: 4rem;
    }

    @media all and (min-width: 60em) {
        .details {
            grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
            gap: 6rem;
        }
    }
</style>
