<script setup lang="ts">
    const props = defineProps<{
        movie: any,
        feature?: boolean,
        // For cards that are on screen straight away
        eager?: boolean,
        overview?: boolean,
        headingLevel?: string,
    }>();

    const year = computed(() => props.movie.release_date?.split('-')[0]);
    const genre = computed(() => genreNames(props.movie)[0]);
    const stars = computed(() => props.movie.vote_average ? (props.movie.vote_average / 2).toFixed(1) : '');
    const sizes = computed(() => props.feature
        ? '(min-width: 78em) 830px, (min-width: 60em) 66vw, 100vw'
        : '(min-width: 78em) 410px, (min-width: 60em) 33vw, (min-width: 40em) 50vw, 100vw');
</script>

<template>
    <article :class="{ card: true, 'card--feature': feature }">
        <div class="card__art">
            <img v-if="movie.backdrop_path" :src="imageUrl('backdrop', 'm', movie.backdrop_path)" :srcset="imageSrcset('backdrop', movie.backdrop_path)" :sizes="sizes" alt="" width="780" height="439" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="feature ? 'high' : undefined" decoding="async">
            <div class="card__heading">
                <component :is="headingLevel || 'h3'" class="card__title">
                    <NuxtLink class="card__link" :to="'/movie/' + movie.id">{{ movie.title }}</NuxtLink>
                </component>
                <p class="card__facts">
                    <span v-if="genre" class="card__genre">{{ genre }}</span>
                    <span v-if="year">{{ year }}</span>
                    <span v-if="movie.runtime">{{ formatRuntime(movie.runtime) }}</span>
                    <span v-if="stars"><span aria-hidden="true">★ {{ stars }}</span><span class="visually-hidden">Rated {{ stars }} out of 5</span></span>
                </p>
            </div>
        </div>
        <div v-if="overview || $slots.default" class="card__body">
            <p v-if="overview && movie.overview" class="card__overview">{{ movie.overview }}</p>
            <div v-if="$slots.default" class="card__extra"><slot /></div>
        </div>
    </article>
</template>

<style scoped>
    .card {
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
        overflow: hidden;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
    }

    /* Image, fade and heading share one grid cell. Nothing in here is positioned,
       so the link's cover below fills the whole card and not just the art. */
    .card__art {
        display: grid;
        grid-template: minmax(0, 1fr) / minmax(0, 1fr);
        aspect-ratio: 16 / 9;
        overflow: hidden;
    }

    .card__art > *,
    .card__art::after {
        grid-area: 1 / 1;
    }

    .card--feature .card__art {
        flex: 1;
    }

    .card__art img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.4s ease-out;
    }

    /* the art fades into the card, so the two read as one piece */
    .card__art::after {
        content: '';
        /* above the image, which gets its own layer while it zooms */
        z-index: 1;
        margin: 24% 0 -1px;
        background: linear-gradient(transparent, rgba(28, 31, 34, 0.75) 60%, var(--color-dark-grey));
    }

    .card__heading {
        z-index: 2;
        align-self: end;
        padding: 1.4rem 1.6rem;
    }

    .card__title {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 3rem;
        line-height: 1;
        text-wrap: balance;
    }

    .card--feature .card__title {
        font-size: clamp(3.4rem, 5.5vw, 6.4rem);
        line-height: 0.95;
    }

    .card__link {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        /* room for the tails of letters like g and y */
        padding-bottom: 0.16em;
        color: var(--color-white);
        text-decoration: none;
        outline: none;
    }

    /* the link covers the whole card */
    .card__link::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 2;
    }

    .card__facts {
        display: flex;
        flex-wrap: wrap;
        gap: 0 1.4rem;
        color: var(--color-light-grey);
    }

    .card__genre {
        color: var(--color-brand);
        font-weight: 600;
    }

    .card__body {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        padding: 0 1.6rem 1.6rem;
    }

    .card__overview {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 4;
        overflow: hidden;
        line-height: 1.45;
    }

    .card__extra {
        position: relative;
        z-index: 3;
        margin-top: auto;
    }

    .card:has(.card__link:focus-visible) {
        outline: 3px solid var(--color-white);
        outline-offset: 3px;
    }

    @media (hover: hover) {
        .card:hover {
            box-shadow: 0 0 0 2px var(--color-brand);
        }

        .card:hover .card__art img {
            transform: scale(1.04);
        }
    }
</style>
