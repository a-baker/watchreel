// Opens the share sheet on phones and tablets, and copies the link everywhere else
export const useShare = () => {
    const copied = ref(false);
    const fallbackUrl = ref('');

    // Returns false when the visitor closes the share sheet
    const share = async (path: string, title: string) => {
        const url = window.location.origin + path;
        copied.value = false;
        fallbackUrl.value = '';

        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
            try {
                await navigator.share({ title, url });
                return true;
            }
            catch (err: any) {
                if (err.name === 'AbortError') return false;
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            copied.value = true;
        }
        catch {
            fallbackUrl.value = url;
        }
        return true;
    };

    return { copied, fallbackUrl, share };
};
