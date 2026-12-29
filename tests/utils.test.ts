import { describe, expect, it } from 'vitest';
import { parseIds } from '../utils/share';
import { formatRuntime, isOnServices, watchOptions } from '../utils/watch';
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

describe('shared links', () => {
    it('keeps only valid, unique ids', () => {
        expect(parseIds('5,abc,5,0,-1,7')).toEqual([5, 7]);
        expect(parseIds(undefined)).toEqual([]);
        expect(parseIds('1,2,3', 2)).toEqual([1, 2]);
    });
});

describe('watching', () => {
    it('lists each service once and treats rental as not on my services', () => {
        expect(watchOptions(movie, 'GB').stream).toEqual([netflix]);
        expect(watchOptions(movie, 'US').stream).toEqual([]);
        expect(isOnServices(movie, 'GB', [8])).toBe(true);
        expect(isOnServices(movie, 'GB', [2])).toBe(false);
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
