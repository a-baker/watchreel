import { describe, expect, it } from 'vitest';
import { addVote, leaders, parseIds, parseVotes, voteQuery } from '../utils/share';
import { discoverQuery, formatRuntime, isOnServices, matchesFilters, pickRandom, watchOptions } from '../utils/tonight';
import { migrateWatchList } from '../utils/legacyWatchList';

const fakeStorage = (items: Record<string, string>) => ({
    getItem: (key: string) => items[key] ?? null,
    setItem: (key: string, value: string) => { items[key] = value; },
}) as unknown as Storage;

const netflix = { provider_id: 8, provider_name: 'Netflix' };
const movie = {
    id: 1,
    runtime: 100,
    genres: [{ id: 35 }],
    'watch/providers': { results: { GB: { link: 'x', flatrate: [netflix], ads: [netflix], rent: [{ provider_id: 2 }] } } },
};
const filters = { mood: 'any', maxRuntime: 0, region: 'GB', services: [] as number[] };

describe('shared links', () => {
    it('keeps only valid, unique ids', () => {
        expect(parseIds('5,abc,5,0,-1,7')).toEqual([5, 7]);
        expect(parseIds(undefined)).toEqual([]);
        expect(parseIds('1,2,3', 2)).toEqual([1, 2]);
    });

    it('round-trips votes, including awkward names', () => {
        const votes = addVote(addVote([], { name: ' Sam~Jo ', ids: [5] }), { name: 'Zoë', ids: [5, 7] });
        const query = voteQuery([5, 7], votes);
        expect(parseVotes(query.v, [5, 7])).toEqual([{ name: 'Sam Jo', ids: [5] }, { name: 'Zoë', ids: [5, 7] }]);
    });

    it('replaces a vote by the same person and ignores unknown movies', () => {
        expect(addVote([{ name: 'Sam', ids: [5] }], { name: 'sam', ids: [7] })).toEqual([{ name: 'sam', ids: [7] }]);
        expect(parseVotes('Sam~5.99', [5, 7])).toEqual([{ name: 'Sam', ids: [5] }]);
        expect(parseVotes(['~5', 'nonsense', null], [5])).toEqual([]);
    });

    it('finds the leaders, with ties and with no votes', () => {
        expect(leaders([5, 7], [{ name: 'a', ids: [5, 7] }])).toEqual([5, 7]);
        expect(leaders([5, 7], [])).toEqual([]);
    });
});

describe('tonight', () => {
    it('only asks for services when some are chosen', () => {
        expect(discoverQuery(filters)).not.toHaveProperty('watch_region');
        expect(discoverQuery({ ...filters, mood: 'funny', maxRuntime: 95, services: [8, 9] }, 2)).toMatchObject({
            with_genres: '35', 'with_runtime.lte': 95, watch_region: 'GB', with_watch_providers: '8|9', page: 2,
        });
    });

    it('lists each service once and treats rental as not on my services', () => {
        expect(watchOptions(movie, 'GB').stream).toEqual([netflix]);
        expect(watchOptions(movie, 'US').stream).toEqual([]);
        expect(isOnServices(movie, 'GB', [8])).toBe(true);
        expect(isOnServices(movie, 'GB', [2])).toBe(false);
    });

    it('filters reel movies', () => {
        expect(matchesFilters(movie, filters)).toBe(true);
        expect(matchesFilters(movie, { ...filters, mood: 'scary' })).toBe(false);
        expect(matchesFilters(movie, { ...filters, maxRuntime: 95 })).toBe(false);
        expect(matchesFilters({ ...movie, runtime: 0 }, { ...filters, maxRuntime: 95 })).toBe(false);
    });

    it('picks unique movies and skips excluded ones', () => {
        const picks = pickRandom([{ id: 1 }, { id: 1 }, { id: 2 }, { id: 3 }], new Set([3]));
        expect(picks.map(({ id }) => id).sort()).toEqual([1, 2]);
    });

    it('formats runtimes', () => {
        expect([formatRuntime(125), formatRuntime(120), formatRuntime(45), formatRuntime(0)]).toEqual(['2h 5m', '2h', '45m', '']);
    });
});

describe('old watch lists', () => {
    it('are copied once', () => {
        const items: Record<string, string> = { state: '{"watchList":[3,"4",3]}' };
        migrateWatchList(fakeStorage(items));
        expect(items.reel).toBe('[3,4]');
        items.reel = '[]';
        migrateWatchList(fakeStorage(items));
        expect(items.reel).toBe('[]');
    });

    it('are ignored when missing or broken', () => {
        for (const state of ['{}', 'nope', '{"watchList":5}', 'null']) {
            const items: Record<string, string> = { state };
            migrateWatchList(fakeStorage(items));
            expect(items.reel).toBeUndefined();
        }
    });
});
