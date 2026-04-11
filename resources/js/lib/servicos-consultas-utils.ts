import type { LookupRow, ViaCepPayload, WeatherPayload } from '@/types/servicos-consultas';

/** Mesmo dia civil no fuso local do navegador. */
export function sameCalendarDay(isoA: string, isoB: string): boolean {
    const a = new Date(isoA);
    const b = new Date(isoB);

    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function resumoLinha(row: LookupRow): string {
    if (row.type === 'viacep') {
        const r = row.response as ViaCepPayload;

        return `${r.localidade ?? '—'} / ${r.uf ?? '—'} — ${r.logradouro ?? ''}`;
    }

    const r = row.response as WeatherPayload;

    return `${r.location_name ?? '—'} — ${r.temperature ?? '—'}°`;
}
