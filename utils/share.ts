// Shared lists live entirely in the link, so they need no account or database.
export const parseIds = (value: unknown, max = 60) => {
    const text = String((Array.isArray(value) ? value[0] : value) ?? '');
    const ids = text.split(',').filter(id => /^\d{1,9}$/.test(id)).map(Number).filter(Boolean);
    return [...new Set(ids)].slice(0, max);
};
