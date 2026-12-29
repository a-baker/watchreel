export interface TonightFilters {
    mood: string;
    maxRuntime: number;
    region: string;
    services: number[];
}

export const MOODS = [
    { id: 'any', label: 'Surprise me', genres: [] },
    { id: 'funny', label: 'Something funny', genres: [35] },
    { id: 'tense', label: 'On the edge of my seat', genres: [53, 80, 9648] },
    { id: 'scary', label: 'Scare me', genres: [27] },
    { id: 'warm', label: 'Warm and cosy', genres: [10749, 10751] },
    { id: 'adventure', label: 'Big adventure', genres: [12, 28, 878, 14] },
    { id: 'thoughtful', label: 'Make me think', genres: [18, 36, 99] },
];

export const RUNTIMES = [
    { minutes: 0, label: 'Any length' },
    { minutes: 95, label: 'About 90 minutes' },
    { minutes: 120, label: 'Under 2 hours' },
    { minutes: 150, label: 'Under 2½ hours' },
];

const moodGenres = (mood: string) => MOODS.find(({ id }) => id === mood)?.genres || [];

export const discoverQuery = ({ mood, maxRuntime, region, services }: TonightFilters, page = 1) => {
    const query: Record<string, string | number> = {
        sort_by: 'popularity.desc',
        'vote_count.gte': 200,
        'vote_average.gte': 6,
        // leaves out shorts
        'with_runtime.gte': 60,
        page,
    };
    const genres = moodGenres(mood);
    if (genres.length) query.with_genres = genres.join('|');
    if (maxRuntime) query['with_runtime.lte'] = maxRuntime;
    if (services.length) {
        query.watch_region = region;
        query.with_watch_providers = services.join('|');
        query.with_watch_monetization_types = 'flatrate|free|ads';
    }
    return query;
};

const uniqueProviders = (...lists: any[][]) => {
    const byId = new Map();
    for (const provider of lists.flat()) {
        if (provider && !byId.has(provider.provider_id)) byId.set(provider.provider_id, provider);
    }
    return [...byId.values()];
};

// Where a movie can be watched in one country, from TMDB's movie details
export const watchOptions = (movie: any, region: string) => {
    const here = movie?.['watch/providers']?.results?.[region] || {};
    return {
        link: here.link as string | undefined,
        stream: uniqueProviders(here.flatrate || [], here.free || [], here.ads || []),
        rent: uniqueProviders(here.rent || []),
        buy: uniqueProviders(here.buy || []),
    };
};

export const isOnServices = (movie: any, region: string, services: number[]) => {
    return watchOptions(movie, region).stream.some(({ provider_id }) => services.includes(provider_id));
};

// The same filters as discoverQuery, for movies we already have the details of
export const matchesFilters = (movie: any, { mood, maxRuntime, region, services }: TonightFilters) => {
    const genres = moodGenres(mood);
    if (genres.length && !movie.genres?.some(({ id }: { id: number }) => genres.includes(id))) return false;
    if (maxRuntime && !(movie.runtime && movie.runtime <= maxRuntime)) return false;
    if (services.length && !isOnServices(movie, region, services)) return false;
    return true;
};

export const pickRandom = <T extends { id: number }>(candidates: T[], exclude: Set<number>, count = 3, random = Math.random) => {
    const pool = [...new Map(candidates.map(movie => [movie.id, movie])).values()].filter(({ id }) => !exclude.has(id));
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    return pool.slice(0, count);
};

export const formatRuntime = (minutes?: number) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    return [hours && `${hours}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(' ');
};
