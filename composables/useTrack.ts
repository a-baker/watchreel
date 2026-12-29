// Records an analytics event. Does nothing on the server or without consent.
export const useTrack = () => {
    const { $track } = useNuxtApp() as any;
    return (name: string, params?: Record<string, unknown>) => $track?.(name, params);
};
