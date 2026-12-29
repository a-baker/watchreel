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
    const genre = computed(() => genreNames(props.movie)[0] || 'Movie');
    const stars = computed(() => props.movie.vote_average ? (props.movie.vote_average / 2).toFixed(1) : '');
    const sizes = computed(() => props.feature
        ? '(min-width: 78em) 830px, (min-width: 60em) 66vw, 100vw'
        : '(min-width: 78em) 410px, (min-width: 60em) 33vw, (min-width: 40em) 50vw, 100vw');
</script>

<template>
    <article :class="{ card: true, 'card--feature': feature }" :style="{ '--ink': movieInk(movie) }">
        <div class="card__main">
            <div class="card__art">
                <img v-if="movie.backdrop_path" :src="imageUrl('backdrop', 'm', movie.backdrop_path)" :srcset="imageSrcset('backdrop', movie.backdrop_path)" :sizes="sizes" alt="" width="780" height="439" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="feature ? 'high' : undefined" decoding="async">
                <component :is="headingLevel || 'h3'" class="card__title">
                    <NuxtLink class="card__link" :to="'/movie/' + movie.id">{{ movie.title }}</NuxtLink>
                </component>
            </div>
            <div v-if="overview || $slots.default" class="card__body">
                <p v-if="overview && movie.overview" class="card__overview">{{ movie.overview }}</p>
                <div v-if="$slots.default" class="card__extra"><slot /></div>
            </div>
        </div>
        <p class="card__stub">
            <span class="card__genre">{{ genre }}</span>
            <span v-if="movie.runtime">{{ formatRuntime(movie.runtime) }}</span>
            <span v-if="year">{{ year }}</span>
            <span v-if="stars"><span aria-hidden="true">★ {{ stars }}</span><span class="visually-hidden">Rated {{ stars }} out of 5</span></span>
        </p>
    </article>
</template>

<style scoped>
    /* A ticket: the art tears off from a stub printed in the genre's ink */
    .card {
        --notch: 0.8rem;

        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .card__main,
    .card__stub {
        --hole: transparent calc(var(--notch) - 0.5px), #000 var(--notch);

        -webkit-mask-composite: source-in;
        mask-composite: intersect;
    }

    .card__main {
        flex: 1;
        display: flex;
        flex-direction: column;
        border-radius: 6px 6px 0 0;
        overflow: hidden;
        background-color: var(--color-dark-grey);
        -webkit-mask-image: radial-gradient(circle at 0 100%, var(--hole)), radial-gradient(circle at 100% 100%, var(--hole));
        mask-image: radial-gradient(circle at 0 100%, var(--hole)), radial-gradient(circle at 100% 100%, var(--hole));
    }

    .card__art {
        position: relative;
        display: flex;
        align-items: flex-end;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        /* also what shows when a movie has no art */
        background: linear-gradient(160deg, color-mix(in srgb, var(--ink) 55%, #000), color-mix(in srgb, var(--ink) 18%, #000));
    }

    .card--feature .card__art {
        flex: 1;
    }

    .card__art img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.4s ease-out;
    }

    .card__art::after {
        content: '';
        position: absolute;
        inset: 30% 0 0;
        background: linear-gradient(transparent, rgba(9, 10, 11, 0.88));
    }

    .card__title {
        position: relative;
        z-index: 1;
        width: 100%;
        padding: 1.4rem 1.6rem 1rem;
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

    .card__body {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        padding: 1.4rem 1.6rem 1.8rem;
    }

    .card__overview {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 4;
        overflow: hidden;
        line-height: 1.45;
    }

    /* sits above the full-card link so its buttons can be used */
    .card__extra {
        position: relative;
        z-index: 3;
        margin-top: auto;
    }

    .card__stub {
        display: flex;
        gap: 1.4rem;
        padding: 0.9rem 1.6rem 1rem;
        border-radius: 0 0 6px 6px;
        background: linear-gradient(90deg, rgba(9, 10, 11, 0.45) 50%, transparent 0) 0.8rem 0 / 1rem 2px repeat-x var(--ink);
        color: var(--color-black);
        font-weight: 600;
        white-space: nowrap;
        transform-origin: 0 0;
        transition: transform 0.2s ease-out;
        -webkit-mask-image: radial-gradient(circle at 0 0, var(--hole)), radial-gradient(circle at 100% 0, var(--hole));
        mask-image: radial-gradient(circle at 0 0, var(--hole)), radial-gradient(circle at 100% 0, var(--hole));
    }

    .card__genre {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* the link covers the whole card, outside the masked parts */
    .card__link::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 2;
    }

    .card:has(.card__link:focus-visible) {
        outline: 3px solid var(--color-white);
        outline-offset: 3px;
        border-radius: 6px;
    }

    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
        .card:hover .card__art img {
            transform: scale(1.04);
        }

        /* the stub starts to tear */
        .card:hover .card__stub {
            transform: translateY(2px) rotate(0.9deg);
        }
    }
</style>
