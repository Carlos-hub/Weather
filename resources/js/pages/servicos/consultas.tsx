import { Head, router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import { LookupHistoryPanel } from '@/components/servicos/lookup-history-panel';
import { ViaCepConsultaPanel } from '@/components/servicos/via-cep-consulta-panel';
import {
    WeatherConsultaPanel,
    type WeatherCitySuggestionFromCep,
} from '@/components/servicos/weather-consulta-panel';
import { home } from '@/routes';
import type {
    PaginatorPayload,
    ViaCepPayload,
} from '@/types/servicos-consultas';

function buildWeatherQueryFromViaCep(payload: ViaCepPayload): string | null {
    const localidade = payload.localidade?.trim();
    if (!localidade) {
        return null;
    }

    const uf = payload.uf?.trim();

    return localidade;
}

export default function ServicosConsultas() {
    const { filters, lookups } = usePage<{
        filters: { type: string; q: string };
        lookups: PaginatorPayload;
    }>().props;

    const reloadLookups = useCallback(() => {
        router.reload({ only: ['lookups', 'filters'] });
    }, []);

    const [cityFromCep, setCityFromCep] =
        useState<WeatherCitySuggestionFromCep | null>(null);

    const onViaCepLookupSuccess = useCallback((payload: ViaCepPayload) => {
        const query = buildWeatherQueryFromViaCep(payload);
        if (!query) {
            return;
        }

        setCityFromCep({ query });
    }, []);

    const applyFilters = useCallback(
        (query: { type?: string; q?: string }) => {
            router.get('/servicos/consultas', query, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [],
    );

    return (
        <>
            <Head title="Consultas ViaCEP e clima" />

            <div className="flex flex-1 flex-col gap-8 p-4 md:p-6">
                <header className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Consultas de serviços
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Pesquise por CEP (ViaCEP) e por cidade (clima). Guarde os
                        resultados e consulte o histórico na grelha abaixo.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    <ViaCepConsultaPanel
                        onSaved={reloadLookups}
                        onLookupSuccess={onViaCepLookupSuccess}
                    />
                    <WeatherConsultaPanel
                        onSaved={reloadLookups}
                        citySuggestionFromCep={cityFromCep}
                    />
                </div>

                <LookupHistoryPanel
                    lookups={lookups}
                    initialType={filters.type ?? ''}
                    initialQ={filters.q ?? ''}
                    onApplyFilters={applyFilters}
                />
            </div>
        </>
    );
}

ServicosConsultas.layout = {
    breadcrumbs: [
        { title: 'Portfólio', href: home() },
        { title: 'Consultas de serviços', href: '/servicos/consultas' },
    ],
};
