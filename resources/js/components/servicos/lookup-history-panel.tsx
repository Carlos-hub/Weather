import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { nativeSelectClassName } from '@/components/servicos/native-select-classes';
import { WeatherLookupCompare } from '@/components/servicos/weather-lookup-compare';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resumoLinha } from '@/lib/servicos-consultas-utils';
import { stripHtml } from '@/lib/strip-html';
import { cn } from '@/lib/utils';
import type { LookupRow, PaginatorPayload } from '@/types/servicos-consultas';

type Props = {
    lookups: PaginatorPayload;
    initialType: string;
    initialQ: string;
    onApplyFilters: (query: { type?: string; q?: string }) => void;
};

export function LookupHistoryPanel({
    lookups,
    initialType,
    initialQ,
    onApplyFilters,
}: Props) {
    const historicoId = useId();
    const [filterType, setFilterType] = useState(initialType ?? '');
    const [filterQ, setFilterQ] = useState(initialQ ?? '');
    const [compareSelection, setCompareSelection] = useState<LookupRow[]>([]);

    const toggleWeatherCompare = useCallback(
        (row: LookupRow, checked: boolean) => {
            if (row.type !== 'weatherstack') {
                return;
            }

            setCompareSelection((prev) => {
                if (!checked) {
                    return prev.filter((r) => r.id !== row.id);
                }

                if (prev.some((r) => r.id === row.id)) {
                    return prev;
                }

                if (prev.length < 2) {
                    return [...prev, row];
                }

                return [prev[1]!, row];
            });
        },
        [],
    );

    useEffect(() => {
        setFilterType(initialType ?? '');
        setFilterQ(initialQ ?? '');
    }, [initialType, initialQ]);

    const applyGridFilters = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            onApplyFilters({
                type: filterType || undefined,
                q: filterQ || undefined,
            });
        },
        [filterType, filterQ, onApplyFilters],
    );

    const paginationSummary = useMemo(() => {
        const { from, to, total } = lookups;

        if (from == null || to == null) {
            return null;
        }

        return `A mostrar ${from}–${to} de ${total} consultas`;
    }, [lookups]);

    return (
        <section
            aria-labelledby={historicoId}
            className="flex flex-col gap-4"
        >
            <div className="space-y-1">
                <h2
                    id={historicoId}
                    className="text-lg font-medium tracking-tight"
                >
                    Histórico de consultas guardadas
                </h2>
                <p className="text-muted-foreground text-sm">
                    Para comparar duas consultas de clima guardadas, marque até
                    duas linhas «Clima» na primeira coluna da grelha; o resumo
                    aparece na secção «Comparar consultas…» abaixo (pode limpar
                    a seleção a qualquer momento).
                </p>
            </div>
            <Card>
                <CardHeader className="space-y-4">
                    <CardTitle>Filtros</CardTitle>
                    <form
                        onSubmit={applyGridFilters}
                        className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
                    >
                        <div className="space-y-2 sm:min-w-[10rem]">
                            <Label htmlFor="filter-type">Tipo</Label>
                            <select
                                id="filter-type"
                                className={nativeSelectClassName}
                                value={filterType}
                                onChange={(e) =>
                                    setFilterType(e.target.value)
                                }
                            >
                                <option value="">Todos</option>
                                <option value="viacep">ViaCEP</option>
                                <option value="weatherstack">Clima</option>
                            </select>
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 sm:max-w-md">
                            <Label htmlFor="filter-q">
                                Pesquisar (texto livre)
                            </Label>
                            <Input
                                id="filter-q"
                                name="q"
                                placeholder="CEP, cidade, logradouro…"
                                value={filterQ}
                                onChange={(e) => setFilterQ(e.target.value)}
                            />
                        </div>
                        <Button type="submit">Aplicar filtros</Button>
                    </form>
                </CardHeader>
                <CardContent className="overflow-x-auto px-0 sm:px-6">
                    {paginationSummary ? (
                        <p
                            className="text-muted-foreground mb-3 px-6 text-sm sm:px-0"
                            aria-live="polite"
                        >
                            {paginationSummary}
                        </p>
                    ) : null}
                    <div className="min-w-[32rem] px-6 sm:min-w-0 sm:px-0">
                        <table className="w-full border-collapse text-left text-sm">
                            <caption className="sr-only">
                                Lista de consultas guardadas
                            </caption>
                            <thead>
                                <tr className="border-b">
                                    <th
                                        scope="col"
                                        className="text-muted-foreground w-10 p-2 font-medium"
                                    >
                                        <span className="sr-only">
                                            Comparar clima
                                        </span>
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-muted-foreground p-2 font-medium"
                                    >
                                        Data
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-muted-foreground p-2 font-medium"
                                    >
                                        Tipo
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-muted-foreground p-2 font-medium"
                                    >
                                        Consulta
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-muted-foreground p-2 font-medium"
                                    >
                                        Resumo
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {lookups.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="text-muted-foreground p-6 text-center"
                                        >
                                            Nenhuma consulta guardada ainda.
                                            Use «Guardar resultado» acima.
                                        </td>
                                    </tr>
                                ) : (
                                    lookups.data.map((row) => (
                                        <tr
                                            key={row.id}
                                            className="border-border hover:bg-muted/50 border-b"
                                        >
                                            <td className="p-2 align-middle">
                                                {row.type === 'weatherstack' ? (
                                                    <Checkbox
                                                        checked={compareSelection.some(
                                                            (r) =>
                                                                r.id === row.id,
                                                        )}
                                                        onCheckedChange={(
                                                            state,
                                                        ) =>
                                                            toggleWeatherCompare(
                                                                row,
                                                                state === true,
                                                            )
                                                        }
                                                        aria-label={`Incluir ${row.input_summary} na comparação de clima`}
                                                    />
                                                ) : null}
                                            </td>
                                            <td className="p-2 whitespace-nowrap">
                                                {new Date(
                                                    row.created_at,
                                                ).toLocaleString()}
                                            </td>
                                            <td className="p-2">
                                                {row.type === 'viacep'
                                                    ? 'ViaCEP'
                                                    : 'Clima'}
                                            </td>
                                            <td className="p-2 font-mono text-xs">
                                                {row.input_summary}
                                            </td>
                                            <td className="p-2 max-w-[18rem] truncate">
                                                {resumoLinha(row)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {lookups.last_page > 1 ? (
                        <nav
                            className="mt-4 flex flex-wrap items-center justify-center gap-1 px-6 sm:px-0"
                            aria-label="Paginação do histórico"
                        >
                            {lookups.links.map((link, i) =>
                                link.url ? (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        preserveScroll
                                        className={cn(
                                            link.active
                                                ? 'bg-primary text-primary-foreground inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm font-medium'
                                                : 'border-border hover:bg-muted inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm',
                                        )}
                                        aria-current={
                                            link.active ? 'page' : undefined
                                        }
                                    >
                                        {stripHtml(link.label)}
                                    </Link>
                                ) : (
                                    <span
                                        key={i}
                                        className="text-muted-foreground inline-flex min-h-9 min-w-9 items-center justify-center px-2 text-sm"
                                        aria-hidden
                                    >
                                        {stripHtml(link.label)}
                                    </span>
                                ),
                            )}
                        </nav>
                    ) : null}
                </CardContent>
            </Card>
            <WeatherLookupCompare
                rows={compareSelection}
                onClearSelection={() => setCompareSelection([])}
            />
        </section>
    );
}
