export const getSlugText = (t: string): string => ((t || '').toLowerCase().trim().replace(/\s+/g, '-'));

export const cutText = (t: string, len: number = 100): string => {
    t = (t || '');
    return t.substr(0, t.length >= len ? len : t.length)
        + (t.length > len ? '...' : '');
}