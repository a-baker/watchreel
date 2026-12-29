export const regionName = (code: string) => {
    try {
        return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
    }
    catch {
        return code;
    }
};
