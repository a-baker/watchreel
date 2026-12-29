import { defineStore, skipHydrate } from 'pinia';
import { useLocalStorage } from '@vueuse/core';
import { getGenres as apiGetGenres, getMovie as apiGetMovie, getPopular as apiGetPopular } from '~/utils/TMDB';

type ID = string | number;

function getById(arr: any[], id: ID) {
    return arr.filter(item => item.id.toString() === id.toString())[0];
}

export const useMoviesStore = defineStore('movies', () => {
    // State
    const genres = ref<any[]>([]);
    const movies = ref<any[]>([]);
    const reel = useLocalStorage<number[]>('reel', []);
    const popularIds = ref<number[]>([]);
    const popularFailed = ref(false);

    // Getters
    const getGenre = computed(() => ((id: ID) => getById(genres.value, id)));
    const getMovie = computed(() => ((id: ID) => getById(movies.value, id)));
    const getPopularMovies = computed(() => popularIds.value.map(getMovie.value).filter(Boolean));
    const getReel = computed(() => reel.value.map(getMovie.value).filter(Boolean));

    // Actions
    const fetchGenres = async () => {
        try {
            const response = await apiGetGenres();
            genres.value = response.genres;
        }
        catch {
            // Cards show without genre tags
        }
    };

    const updateMovieData = (id: ID, data: object) => {
        const movie = getById(movies.value, id);
        if (movie) {
            Object.assign(movie, data);
        }
        else {
            movies.value.push(Object.assign({ id }, data));
        }
    };

    const pendingDetails = new Map<string, Promise<void>>();

    // Rejects if the movie can't be loaded, so a later call tries again
    const fetchMovieDetails = (id: ID): Promise<void> => {
        if (getMovie.value(id)?.detailsFetched) return Promise.resolve();

        const key = id.toString();
        let request = pendingDetails.get(key);
        if (!request) {
            request = loadMovieDetails(id).finally(() => pendingDetails.delete(key));
            pendingDetails.set(key, request);
        }
        return request;
    };

    const loadMovieDetails = async (id: ID) => {
        const { credits, videos, similar: similarPage, ...movie } = await apiGetMovie(id, ['similar', 'credits', 'videos', 'watch/providers']);
        const similar = similarPage?.results || [];
        const trailers = (videos?.results || []).filter((video: any) => video.site === 'YouTube' && video.type === 'Trailer');

        for (const similarMovie of similar) {
            updateMovieData(similarMovie.id, similarMovie);
        }

        updateMovieData(movie.id, {
            ...movie,
            similar,
            cast: (credits?.cast || []).slice(0, 10),
            trailer: (trailers.find((video: any) => video.official) || trailers[0])?.key,
            detailsFetched: true,
        });
    };

    // Loads several movies and returns how many failed
    const fetchAllDetails = async (ids: ID[]) => {
        const results = await Promise.allSettled(ids.map(fetchMovieDetails));
        return results.filter(({ status }) => status === 'rejected').length;
    };

    const fetchPopularMovies = async () => {
        try {
            const response = await apiGetPopular('movie');
            for (const movie of response.results) {
                updateMovieData(movie.id, movie);
            }
            popularIds.value = response.results.map(({ id }: { id: number }) => id);
            popularFailed.value = false;
        }
        catch {
            popularFailed.value = true;
        }
    };

    const addToReel = (id: number) => {
        if (!reel.value.includes(id)) reel.value.push(id);
    };

    const removeFromReel = (id: number) => {
        reel.value = reel.value.filter(reelId => reelId !== id);
    };

    const toggleOnReel = (id: number) => {
        const addingToList = !(reel.value.includes(id));

        if (addingToList) {
            addToReel(id);
        }
        else {
            removeFromReel(id);
        }
    };

    return { 
        genres, movies, reel: skipHydrate(reel), popularIds, popularFailed,
        getGenre, getMovie, getPopularMovies, getReel,
        fetchGenres, updateMovieData, fetchMovieDetails, fetchAllDetails, fetchPopularMovies, addToReel, removeFromReel, toggleOnReel,
    };
});
