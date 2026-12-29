<script setup lang="ts">
    const moviesStore = useMoviesStore();
    const viewerStore = useViewerStore();
    const track = useTrack();

    useHead({ title: 'My Reel' });

    const tab = ref<'reel' | 'seen'>('reel');
    const sort = ref('added');
    const onlyMine = ref(false);
    const loading = ref(false);
    const failed = ref(0);

    // Most recently seen first
    const seenIds = computed(() => [...viewerStore.seenIds].sort((a, b) => viewerStore.seen[b]!.at.localeCompare(viewerStore.seen[a]!.at)));
    // Most recently added first
    const ids = computed(() => tab.value === 'reel' ? [...moviesStore.reel].reverse() : seenIds.value);

    const load = async () => {
        loading.value = true;
        failed.value = await moviesStore.fetchAllDetails(ids.value);
        loading.value = false;
    };
    watch(tab, load, { immediate: true });

    const comparers: Record<string, (a: any, b: any) => number> = {
        title: (a, b) => a.title.localeCompare(b.title),
        rating: (a, b) => b.vote_average - a.vote_average,
        shortest: (a, b) => (a.runtime || Infinity) - (b.runtime || Infinity),
        mine: (a, b) => (viewerStore.seen[b.id]?.rating || 0) - (viewerStore.seen[a.id]?.rating || 0),
    };

    const movies = computed(() => {
        const list = ids.value
            .map(moviesStore.getMovie)
            .filter(movie => movie?.detailsFetched)
            .filter(movie => !onlyMine.value || isOnServices(movie, viewerStore.region, viewerStore.services));
        const compare = comparers[sort.value];
        return compare ? list.sort(compare) : list;
    });

    const selectTab = (value: 'reel' | 'seen') => {
        tab.value = value;
        sort.value = 'added';
    };
</script>

<template>
    <div class="reel">
        <h1 class="page-title">My Reel</h1>
        <div class="controls">
            <div class="chips">
                <button type="button" class="chip" :aria-pressed="tab === 'reel'" @click="selectTab('reel')">To watch ({{ moviesStore.reel.length }})</button>
                <button type="button" class="chip" :aria-pressed="tab === 'seen'" @click="selectTab('seen')">Seen ({{ seenIds.length }})</button>
            </div>
            <template v-if="ids.length">
                <label class="sort">Sort by
                    <select v-model="sort" class="dropdown">
                        <option value="added">Newest first</option>
                        <option v-if="tab === 'seen'" value="mine">My rating</option>
                        <option value="title">Title</option>
                        <option value="rating">TMDB rating</option>
                        <option value="shortest">Shortest</option>
                    </select>
                </label>
                <label v-if="viewerStore.services.length"><input v-model="onlyMine" type="checkbox"> On my services</label>
                <NuxtLink v-else to="/services">Choose my services</NuxtLink>
                <ShareButton v-if="tab === 'reel'" :path="'/list?ids=' + moviesStore.reel.slice(-60).join(',')" title="My reel" :label="ids.length > 60 ? 'Share my latest 60' : 'Share my reel'" @shared="track('share', { content_type: 'reel' })" />
            </template>
        </div>

        <ErrorMessage v-if="failed && !loading" :message="`We couldn't load ${failed} of your movies.`" @retry="load" />
        <div v-if="!ids.length" class="notice"><p>
            {{ tab === 'reel'
                ? 'There are no movies on your reel. You can keep track of the movies you want to watch with the "Add to my reel" button on any movie.'
                : 'Movies you mark as seen will show here, with your ratings.' }}
        </p>
            <NuxtLink v-if="tab === 'reel'" class="button" to="/">Find some movies</NuxtLink>
        </div>
        <p v-else-if="loading && !movies.length">Loading your movies…</p>
        <CardList v-else-if="movies.length" :movies="movies" v-slot="{ movie }">
            <MovieActions :movie="movie" show-reel />
        </CardList>
        <p v-else-if="onlyMine" class="notice">None of these are on your services right now.</p>

        <p v-if="ids.length" class="hint">Your reel is saved in this browser only. To move it to another device, open your shared link there and add the movies.</p>
    </div>
</template>

<style scoped>
    .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem 2rem;
    }

    .sort {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .hint {
        color: var(--color-muted);
    }
</style>
