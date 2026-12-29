// Google Analytics 4. Loads only when an ID is set and the visitor has agreed to it.
export default defineNuxtPlugin(() => {
    const { gaId } = useRuntimeConfig().public;
    const enabled = String(gaId).startsWith('G-');
    const consent = useAnalyticsConsent();
    const router = useRouter();
    const w = window as any;
    let loaded = false;

    // Shared links carry names and movie choices in the query, so only the path is sent
    const pageLocation = () => window.location.origin + router.currentRoute.value.path;

    // gtag needs the arguments object itself, not an array
    function gtag(..._args: any[]) {
        w.dataLayer.push(arguments);
    }

    const track = (name: string, params: Record<string, unknown> = {}) => {
        if (loaded && consent.value === 'yes') gtag('event', name, { page_location: pageLocation(), ...params });
    };

    const load = () => {
        if (loaded || !enabled) return;
        loaded = true;
        w.dataLayer = w.dataLayer || [];
        gtag('js', new Date());
        gtag('config', gaId, { send_page_view: false, page_location: pageLocation(), page_referrer: '' });
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        document.head.appendChild(script);
        track('page_view');
    };

    watch(consent, (value) => {
        w[`ga-disable-${gaId}`] = value !== 'yes';
        if (value === 'yes') load();
    }, { immediate: true });

    router.afterEach((to, from) => {
        if (to.path !== from.path) track('page_view');
    });

    return { provide: { track } };
});
