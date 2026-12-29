<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const viewerStore = useViewerStore();
    const track = useTrack();

    useHead({ title: 'Tonight' });

    const mood = ref('any');
    const maxRuntime = ref(0);
    const source = ref<'all' | 'reel'>('all');

    const pickIds = ref<number[]>([]);
    const status = ref<'idle' | 'loading' | 'done' | 'failed'>('idle');
    const alreadyShown = new Set<number>();
    const results = ref<HTMLElement>();

    const picks = computed(() => pickIds.value.map(moviesStore.getMovie).filter(Boolean));
    const filters = computed(() => ({
        mood: mood.value,
        maxRuntime: maxRuntime.value,
        region: viewerStore.region,
        services: viewerStore.services,
    }));

    // Old picks no longer match once a filter changes
    watch([filters, source], () => {
        alreadyShown.clear();
        pickIds.value = [];
        status.value = 'idle';
    });

    const findCandidates = async () => {
        if (source.value === 'reel') {
            const failed = await moviesStore.fetchAllDetails(moviesStore.reel);
            if (failed && failed === moviesStore.reel.length) throw new Error('No reel movies loaded');
            return moviesStore.getReel.filter(movie => matchesFilters(movie, filters.value));
        }

        const firstPage = await discoverMovies(discoverQuery(filters.value));
        const page = 1 + Math.floor(Math.random() * Math.min(firstPage.total_pages, 5));
        if (page <= 1) return firstPage.results;
        const otherPage = await discoverMovies(discoverQuery(filters.value, page));
        return [...firstPage.results, ...otherPage.results];
    };

    const pick = async () => {
        const askedFor = filters.value;
        status.value = 'loading';
        try {
            const candidates = await findCandidates();
            const seen = new Set(viewerStore.seenIds);
            let chosen = pickRandom(candidates, new Set([...seen, ...alreadyShown]));
            if (!chosen.length && alreadyShown.size) {
                // Everything has been shown, so start again
                alreadyShown.clear();
                chosen = pickRandom(candidates, seen);
            }

            for (const movie of chosen) moviesStore.updateMovieData(movie.id, movie);
            // Runtimes and services come with the details. Without them the picks still show.
            await moviesStore.fetchAllDetails(chosen.map(({ id }) => id));
            if (askedFor !== filters.value) return;

            chosen.forEach(({ id }) => alreadyShown.add(id));
            pickIds.value = chosen.map(({ id }) => id);
            status.value = 'done';
            track('tonight_pick', { mood: mood.value, source: source.value });
            await nextTick();
            results.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        catch {
            if (askedFor === filters.value) status.value = 'failed';
        }
    };

    const streamingOn = (movie: any) => {
        const { stream } = watchOptions(movie, viewerStore.region);
        const mine = stream.filter(({ provider_id }) => viewerStore.services.includes(provider_id));
        return (mine.length ? mine : stream).slice(0, 3).map(({ provider_name }) => provider_name).join(', ');
    };
</script>

<template>
    <div class="tonight">
        <h1>Pick tonight's movie</h1>

        <ServicePicker />

        <fieldset class="group">
            <legend>In the mood for</legend>
            <div class="chips">
                <button v-for="option in MOODS" :key="option.id" type="button" class="chip" :aria-pressed="mood === option.id" @click="mood = option.id">{{ option.label }}</button>
            </div>
        </fieldset>

        <fieldset class="group">
            <legend>How long have you got?</legend>
            <div class="chips">
                <button v-for="option in RUNTIMES" :key="option.minutes" type="button" class="chip" :aria-pressed="maxRuntime === option.minutes" @click="maxRuntime = option.minutes">{{ option.label }}</button>
            </div>
        </fieldset>

        <fieldset v-if="moviesStore.reel.length" class="group">
            <legend>Choose from</legend>
            <div class="chips">
                <button type="button" class="chip" :aria-pressed="source === 'all'" @click="source = 'all'">Everything</button>
                <button type="button" class="chip" :aria-pressed="source === 'reel'" @click="source = 'reel'">My reel</button>
            </div>
        </fieldset>

        <button type="button" class="button button--main" :disabled="status === 'loading'" @click="pick">
            {{ status === 'loading' ? 'Finding movies…' : pickIds.length ? 'Show me others' : 'Find me three movies' }}
        </button>

        <div ref="results" class="results" aria-live="polite">
            <ErrorMessage v-if="status === 'failed'" @retry="pick" />
            <p v-else-if="status === 'done' && !picks.length" class="notice">Nothing matches all of that. Try another mood, a longer runtime or more services.</p>
            <template v-else-if="picks.length">
                <CardList :movies="picks" title="Tonight's picks" v-slot="{ movie }">
                    <p class="facts">{{ [formatRuntime(movie.runtime), streamingOn(movie)].filter(Boolean).join(' · ') }}</p>
                    <MovieActions :movie="movie" show-reel />
                </CardList>
                <NuxtLink v-if="picks.length > 1" class="button" :to="{ path: '/vote', query: voteQuery(pickIds, []) }" @click="track('vote_start')">Vote on these together</NuxtLink>
            </template>
        </div>
    </div>
</template>

<style scoped>
    h1 {
        margin: 3rem 0 2.4rem;
        font-size: 4rem;
        line-height: 1.1;
    }

    .button--main {
        padding: 1.4rem 2.4rem;
        font-size: 2rem;
    }

    .results {
        scroll-margin-top: 2rem;
    }

    .facts {
        margin-bottom: 1rem;
    }
</style>
