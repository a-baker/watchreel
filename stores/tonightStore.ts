import { defineStore } from 'pinia';

const PICKS = 3;
// Later pages are obscure, so stop here
const MAX_PAGES = 8;

export const useTonightStore = defineStore('tonight', () => {
    const moviesStore = useMoviesStore();
    const viewerStore = useViewerStore();

    const mood = ref('any');
    const maxRuntime = ref(0);
    const source = ref<'all' | 'reel'>('all');

    const pickIds = ref<number[]>([]);
    const status = ref<'idle' | 'loading' | 'ready' | 'failed'>('idle');

    const filters = computed(() => ({
        mood: mood.value,
        maxRuntime: maxRuntime.value,
        region: viewerStore.region,
        services: viewerStore.services,
    }));
    const filterKey = computed(() => JSON.stringify([filters.value, source.value]));
    const picks = computed(() => pickIds.value.map(moviesStore.getMovie).filter(Boolean));

    // Movies that match, waiting to be shown. Swapping takes from here, so it's instant.
    let pool: any[] = [];
    let pagesLeft: number[] = [];
    let shown = new Set<number>();
    let loadedKey = '';
    let latest = 0;

    const loadPage = async (page: number) => {
        const response = await discoverMovies(discoverQuery(filters.value, page));
        return { movies: response.results, pages: Math.min(response.total_pages, MAX_PAGES) };
    };

    const loadPool = async () => {
        if (source.value === 'reel') {
            const failed = await moviesStore.fetchAllDetails(moviesStore.reel);
            if (failed && failed === moviesStore.reel.length) throw new Error('No reel movies loaded');
            return { movies: moviesStore.getReel.filter(movie => matchesFilters(movie, filters.value)), pagesLeft: [] };
        }

        // Start somewhere in the first few pages, so it isn't the same movies every night
        let page = 1 + Math.floor(Math.random() * 3);
        let result = await loadPage(page);
        if (!result.movies.length && page > 1) {
            page = 1;
            result = await loadPage(page);
        }
        const others = Array.from({ length: result.pages }, (_, i) => i + 1).filter(other => other !== page);
        return { movies: result.movies, pagesLeft: others.sort(() => Math.random() - 0.5) };
    };

    const draw = async (count: number, request: number) => {
        const available = () => pickRandom(pool, new Set([...viewerStore.seenIds, ...shown, ...pickIds.value]), count);

        let chosen = available();
        while (chosen.length < count && pagesLeft.length) {
            const { movies } = await loadPage(pagesLeft[0]!);
            if (request !== latest) return [];
            pagesLeft.shift();
            pool.push(...movies);
            chosen = available();
        }
        if (!chosen.length && shown.size) {
            // Everything has been shown, so go round again
            shown.clear();
            chosen = available();
        }
        for (const movie of chosen) {
            shown.add(movie.id);
            if (!moviesStore.getMovie(movie.id)) moviesStore.updateMovieData(movie.id, movie);
        }
        // Adds the runtime and services when they arrive. The picks don't wait for them.
        moviesStore.fetchAllDetails(chosen.map(({ id }) => id));
        return chosen.map(({ id }) => id);
    };

    const refresh = async () => {
        const request = ++latest;
        const key = filterKey.value;
        status.value = 'loading';
        try {
            const loaded = await loadPool();
            if (request !== latest) return;
            pool = [...loaded.movies];
            pagesLeft = loaded.pagesLeft;
            shown = new Set();
            pickIds.value = [];
            const chosen = await draw(PICKS, request);
            if (request !== latest) return;
            pickIds.value = chosen;
            loadedKey = key;
            status.value = 'ready';
        }
        catch {
            if (request === latest) status.value = 'failed';
        }
    };

    // Keeps the current picks when nothing has changed, such as when coming back from a movie page
    const refreshIfChanged = () => {
        if (loadedKey !== filterKey.value || status.value !== 'ready') return refresh();
    };

    // Both return false when there is nothing else to show
    const swap = async (id: number) => {
        const request = latest;
        const [replacement] = await draw(1, request).catch(() => []);
        if (request !== latest || !replacement) return false;
        pickIds.value = pickIds.value.map(pickId => pickId === id ? replacement : pickId);
        return true;
    };

    const swapAll = async () => {
        const request = latest;
        const chosen = await draw(PICKS, request).catch(() => []);
        if (request !== latest || !chosen.length) return false;
        pickIds.value = chosen;
        return true;
    };

    const setPicks = (ids: number[]) => {
        pickIds.value = ids;
    };

    return { mood, maxRuntime, source, pickIds, status, filterKey, picks, refresh, refreshIfChanged, swap, swapAll, setPicks };
});
