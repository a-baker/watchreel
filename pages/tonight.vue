<script setup lang="ts">
    const tonight = useTonightStore();
    const moviesStore = useMoviesStore();
    const viewerStore = useViewerStore();
    const route = useRoute();
    const router = useRouter();
    const track = useTrack();

    useHead({ title: 'Tonight' });

    // The home page links here with a mood
    if (MOODS.some(({ id }) => id === route.query.mood)) tonight.mood = String(route.query.mood);
    if (!moviesStore.reel.length) tonight.source = 'all';
    tonight.refreshIfChanged();

    // Picks follow the filters, with a short wait in case several change at once
    let timer: ReturnType<typeof setTimeout>;
    watch(() => tonight.filterKey, () => {
        notice.value = null;
        clearTimeout(timer);
        timer = setTimeout(tonight.refresh, 250);
        track('tonight_filter', { mood: tonight.mood, source: tonight.source });
    });
    // Keeps the mood in the address, so going back or reloading returns to it
    watch(() => tonight.mood, mood => router.replace({ query: { mood } }));
    onBeforeUnmount(() => clearTimeout(timer));

    const servicesOpen = ref(false);
    const servicesLabel = computed(() => {
        const count = viewerStore.services.length;
        return count ? `On my ${count === 1 ? 'service' : `${count} services`}` : 'Choose my services';
    });

    const notice = ref<{ text: string, undo?: () => void } | null>(null);
    const NOTHING_ELSE = 'That\'s everything for these choices. Try another mood or length.';

    const swap = async (movie: any) => {
        notice.value = null;
        if (!await tonight.swap(movie.id)) notice.value = { text: NOTHING_ELSE };
        track('tonight_swap');
    };

    const swapAll = async () => {
        notice.value = null;
        if (!await tonight.swapAll()) notice.value = { text: NOTHING_ELSE };
        track('tonight_swap_all');
    };

    // Marks a pick as seen and replaces it, with a way back
    const seen = async (movie: any) => {
        const before = [...tonight.pickIds];
        const wasOnReel = moviesStore.reel.includes(movie.id);
        viewerStore.markSeen(movie.id);
        if (!await tonight.swap(movie.id)) tonight.setPicks(before.filter(id => id !== movie.id));
        notice.value = {
            text: `${movie.title} marked as seen.`,
            undo: () => {
                viewerStore.unmarkSeen(movie.id);
                if (wasOnReel) moviesStore.addToReel(movie.id);
                tonight.setPicks(before);
                notice.value = null;
            },
        };
    };

    const streamingOn = (movie: any) => {
        const { stream } = watchOptions(movie, viewerStore.region);
        const mine = stream.filter(({ provider_id }) => viewerStore.services.includes(provider_id));
        return (mine.length ? mine : stream).slice(0, 2).map(({ provider_name }) => provider_name).join(', ');
    };
</script>

<template>
    <div>
        <h1 class="page-title">Three for tonight</h1>

        <div class="filters">
            <div class="moods" role="group" aria-label="Mood">
                <button v-for="option in MOODS" :key="option.id" type="button" class="chip" :style="{ '--ink': inkFor(option.genres[0]) }" :aria-pressed="tonight.mood === option.id" @click="tonight.mood = option.id">{{ option.label }}</button>
            </div>
            <div class="chips">
                <button type="button" class="chip" :aria-expanded="servicesOpen" aria-controls="services" @click="servicesOpen = !servicesOpen">{{ servicesLabel }} <span aria-hidden="true">{{ servicesOpen ? '▴' : '▾' }}</span></button>
                <select v-model="tonight.maxRuntime" class="field" aria-label="Length">
                    <option v-for="option in RUNTIMES" :key="option.minutes" :value="option.minutes">{{ option.label }}</option>
                </select>
                <select v-if="moviesStore.reel.length" v-model="tonight.source" class="field" aria-label="Choose from">
                    <option value="all">From everything</option>
                    <option value="reel">From my reel</option>
                </select>
            </div>
            <div v-if="servicesOpen" id="services" class="services-panel">
                <ServicePicker />
                <button type="button" class="button" @click="servicesOpen = false">Done</button>
            </div>
        </div>

        <ErrorMessage v-if="tonight.status === 'failed'" @retry="tonight.refresh" />
        <div v-else-if="tonight.status === 'ready' && !tonight.picks.length" class="notice">
            <p>Nothing matches all of that. Try another mood, a longer movie or more services.</p>
        </div>
        <template v-else>
            <p class="visually-hidden" role="status">{{ tonight.status === 'loading' ? 'Finding movies' : `Tonight's picks: ${tonight.picks.map(({ title }) => title).join(', ')}` }}</p>
            <div class="picks" :aria-busy="tonight.status === 'loading'">
                <template v-if="tonight.picks.length">
                    <Card v-for="movie in tonight.picks" :key="movie.id" class="pick" :movie="movie" overview eager heading-level="h2">
                        <p class="pick__services">{{ movie.detailsFetched ? streamingOn(movie) || 'Not streaming, see where to rent' : '&nbsp;' }}</p>
                        <div class="pick__actions">
                            <button type="button" class="chip" :aria-label="'Swap ' + movie.title" @click="swap(movie)">Swap</button>
                            <button type="button" class="chip" :aria-label="'Seen it: ' + movie.title" @click="seen(movie)">Seen it</button>
                            <button type="button" class="chip" :aria-pressed="moviesStore.reel.includes(movie.id)" :aria-label="'Save to my reel: ' + movie.title" @click="moviesStore.toggleOnReel(movie.id)">{{ moviesStore.reel.includes(movie.id) ? 'Saved' : 'Save' }}</button>
                        </div>
                    </Card>
                </template>
                <template v-else>
                    <div v-for="n in 3" :key="n" class="blank" />
                </template>
            </div>

            <div class="decide">
                <p v-if="notice" class="decide__notice" role="status">
                    {{ notice.text }}
                    <button v-if="notice.undo" type="button" class="decide__undo" @click="notice.undo">Undo</button>
                </p>
                <button type="button" class="chip" :disabled="!tonight.picks.length" @click="swapAll">Swap all</button>
                <NuxtLink v-if="tonight.picks.length > 1" class="button" :to="{ path: '/vote', query: voteQuery(tonight.pickIds, []) }" @click="track('vote_start')">Decide together</NuxtLink>
            </div>
        </template>
    </div>
</template>

<style scoped>
    .filters {
        display: grid;
        gap: 1.2rem;
        margin-bottom: 2.4rem;
    }

    /* one swipeable row on phones, so the picks stay near the top */
    .moods {
        display: flex;
        gap: 0.8rem;
        margin: 0 -1.6rem;
        padding: 3px 1.6rem;
        overflow-x: auto;
        scrollbar-width: none;
    }

    .moods .chip {
        flex: none;
    }

    .field {
        font-weight: 600;
    }

    .services-panel {
        padding: 1.6rem;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
    }

    .services-panel > .button {
        margin-top: 1.6rem;
    }

    .picks {
        display: grid;
        gap: 2rem 1.6rem;
        transition: opacity 0.15s;
    }

    .picks[aria-busy='true'] {
        opacity: 0.45;
    }

    .blank {
        min-height: 38rem;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
    }

    .pick {
        animation: deal 0.25s ease-out;
    }

    @keyframes deal {
        from {
            transform: translateY(1.2rem);
            opacity: 0;
        }
    }

    .pick__services {
        margin-bottom: 1.2rem;
        font-weight: 600;
    }

    .pick__actions {
        display: flex;
        gap: 0.8rem;
    }

    .pick__actions .chip {
        flex: 1;
        padding: 0.6rem 0.8rem;
        background-color: var(--color-dark-grey);
    }

    .pick__actions .chip[aria-pressed='true'] {
        background-color: var(--ink);
    }

    /* stays in reach while scrolling the picks */
    .decide {
        position: sticky;
        bottom: 0;
        z-index: 5;
        display: flex;
        flex-wrap: wrap;
        gap: 0.8rem;
        margin: 1.2rem -1.6rem 0;
        padding: 1.2rem 1.6rem calc(1.2rem + env(safe-area-inset-bottom));
        background-color: var(--color-black);
    }

    .decide .button {
        flex: 1;
    }

    .decide__notice {
        flex-basis: 100%;
    }

    .decide__undo {
        min-height: 3.2rem;
        padding: 0 0.6rem;
        border: none;
        background: none;
        color: var(--color-brand);
        font-weight: 600;
        text-decoration: underline;
        cursor: pointer;
    }

    @media all and (min-width: 48em) {
        .moods {
            flex-wrap: wrap;
        }

        .decide .button {
            flex: none;
        }
    }

    @media all and (min-width: 60em) {
        .picks {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }
</style>
