// TMDB's movie genres. The list hardly ever changes, so keeping it here saves a request on every visit.
// Each genre has its own ink, used on ticket stubs. All of them are light enough for black text.
export const GENRES: Record<number, { name: string, ink: string }> = {
    12: { name: 'Adventure', ink: '#4fd8bf' },
    14: { name: 'Fantasy', ink: '#c9a2ff' },
    16: { name: 'Animation', ink: '#ffa8dc' },
    18: { name: 'Drama', ink: '#8fbcff' },
    27: { name: 'Horror', ink: '#ff6a55' },
    28: { name: 'Action', ink: '#ff9d3c' },
    35: { name: 'Comedy', ink: '#ffd73f' },
    36: { name: 'History', ink: '#dcb277' },
    37: { name: 'Western', ink: '#e89f68' },
    53: { name: 'Thriller', ink: '#d3f25a' },
    80: { name: 'Crime', ink: '#c4cdd6' },
    99: { name: 'Documentary', ink: '#a9dc9a' },
    878: { name: 'Science Fiction', ink: '#63d5ff' },
    9648: { name: 'Mystery', ink: '#a9a4ff' },
    10402: { name: 'Music', ink: '#ff8fc0' },
    10749: { name: 'Romance', ink: '#ff9fae' },
    10751: { name: 'Family', ink: '#7fe39a' },
    10752: { name: 'War', ink: '#b7bf8c' },
    10770: { name: 'TV Movie', ink: '#d8d4d5' },
};

const DEFAULT_INK = '#fbd1a2';

export const movieGenreIds = (movie: any): number[] => movie?.genres?.map(({ id }: { id: number }) => id) || movie?.genre_ids || [];

export const genreNames = (movie: any) => movieGenreIds(movie).map(id => GENRES[id]?.name).filter(Boolean) as string[];

export const inkFor = (genreId?: number) => (genreId && GENRES[genreId]?.ink) || DEFAULT_INK;

export const movieInk = (movie: any) => inkFor(movieGenreIds(movie)[0]);
