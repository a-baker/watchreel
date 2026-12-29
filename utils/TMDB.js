const get = (path, query = {}, options = {}) => $fetch(`/api/tmdb${path}`, { query, ...options });

export const search = (type, searchTerm = '', options = {}) => {
    return get(`/search/${encodeURIComponent(type)}`, { query: searchTerm }, options);
};

export const getMovie = (id, append = []) => get(`/movie/${id}`, { append_to_response: append.join(',') });

export const getPopular = type => get(`/${encodeURIComponent(type)}/popular`);

export const getPerson = id => get(`/person/${id}`, { append_to_response: 'movie_credits' });

export const discoverMovies = query => get('/discover/movie', query);

export const getWatchProviders = region => get('/watch/providers/movie', { watch_region: region });

export const getWatchRegions = () => get('/watch/providers/regions');

const BASE_IMAGE_URL = 'https://image.tmdb.org/t/p';

const sizes = {
    backdrop: ['w300', 'w780', 'w1280' ],
    logo: ['w45', 'w185', 'w500'],
    poster: ['w92', 'w185', 'w780'],
    profile: ['w45', 'w185', 'h632'],
    still: ['w92', 'w185', 'w300'],
};

const sizePointer = {
    's': 0,
    'm': 1,
    'l': 2,
};

export const imageUrl = (type, size = 'original', path) => {
    if (!path) {
        // grey pixel
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQYV2O4devWfwAIrgOO0ZEgnQAAAABJRU5ErkJggg==';
    }
    let sizeName = size;
    if (size !== 'original') sizeName = sizes[type][sizePointer[size]];
    return `${BASE_IMAGE_URL}/${sizeName}${path}`;
};

// Lets the browser choose the smallest image that will look sharp
export const imageSrcset = (type, path) => sizes[type]
    .filter(size => size.startsWith('w'))
    .map(size => `${BASE_IMAGE_URL}/${size}${path} ${size.slice(1)}w`)
    .join(', ');
