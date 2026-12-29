import { defineStore, skipHydrate } from 'pinia';
import { useLocalStorage } from '@vueuse/core';

interface Seen {
    rating: number | null;
    at: string;
}

const guessRegion = () => {
    if (import.meta.server) return 'GB';
    const region = navigator.language?.split('-').find(part => /^[A-Z]{2}$/.test(part));
    return region || 'GB';
};

// What this visitor has told us. Kept in their browser only.
export const useViewerStore = defineStore('viewer', () => {
    const chosenRegion = useLocalStorage('region', '');
    const services = useLocalStorage<number[]>('services', []);
    const seen = useLocalStorage<Record<string, Seen>>('seen', {});

    const region = computed({
        get: () => chosenRegion.value || guessRegion(),
        set: (value) => { chosenRegion.value = value; },
    });

    const seenIds = computed(() => Object.keys(seen.value).map(Number));

    const toggleService = (id: number) => {
        services.value = services.value.includes(id)
            ? services.value.filter(service => service !== id)
            : [...services.value, id];
    };

    const markSeen = (id: number) => {
        seen.value = { ...seen.value, [id]: { rating: null, at: new Date().toISOString() } };
        useMoviesStore().removeFromReel(id);
    };

    const unmarkSeen = (id: number) => {
        const { [id]: _removed, ...rest } = seen.value;
        seen.value = rest;
    };

    const rate = (id: number, rating: number) => {
        const entry = seen.value[id];
        if (entry) seen.value = { ...seen.value, [id]: { ...entry, rating: entry.rating === rating ? null : rating } };
    };

    return {
        chosenRegion: skipHydrate(chosenRegion), services: skipHydrate(services), seen: skipHydrate(seen),
        region: skipHydrate(region), seenIds,
        toggleService, markSeen, unmarkSeen, rate,
    };
});
