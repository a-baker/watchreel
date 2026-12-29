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

export const formatRuntime = (minutes?: number) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    return [hours && `${hours}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(' ');
};
