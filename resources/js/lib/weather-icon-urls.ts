/** Normaliza URLs de ícone devolvidas pela API (lista, string solta ou dados antigos). */
export function listWeatherIconUrls(icons: unknown): string[] {
    if (typeof icons === 'string') {
        const t = icons.trim();

        return t === '' ? [] : [t];
    }

    if (!Array.isArray(icons)) {
        return [];
    }

    return icons.filter(
        (u): u is string => typeof u === 'string' && u.trim() !== '',
    );
}
