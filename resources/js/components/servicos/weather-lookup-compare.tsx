import type { ReactNode } from 'react';
import { WeatherConditionVisual } from '@/components/servicos/weather-condition-visual';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { sameCalendarDay } from '@/lib/servicos-consultas-utils';
import { listWeatherIconUrls } from '@/lib/weather-icon-urls';
import type { LookupRow, WeatherPayload } from '@/types/servicos-consultas';

type Props = {
    rows: LookupRow[];
    onClearSelection?: () => void;
};

function asWeather(row: LookupRow): WeatherPayload {
    return row.response as WeatherPayload;
}

export function WeatherLookupCompare({
    rows,
    onClearSelection,
}: Props) {
    if (rows.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Comparar consultas de clima guardadas</CardTitle>
                    <CardDescription>
                        Na grelha acima, use a primeira coluna (caixa) nas linhas
                        de tipo «Clima» para escolher até duas consultas. A
                        tabela de comparação aparece aqui com os dados tal como
                        foram guardados.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    if (rows.length === 1) {
        return (
            <Card>
                <CardHeader className="space-y-3 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
                    <div className="space-y-1.5">
                        <CardTitle>Comparar consultas de clima guardadas</CardTitle>
                        <CardDescription>
                            Marque uma segunda linha de «Clima» na tabela
                            (máximo duas seleções; ao marcar uma terceira,
                            substitui-se a primeira).
                        </CardDescription>
                    </div>
                    {onClearSelection ? (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                            onClick={onClearSelection}
                        >
                            Limpar seleção
                        </Button>
                    ) : null}
                </CardHeader>
            </Card>
        );
    }

    const [a, b] = rows;

    if (a.type !== 'weatherstack' || b.type !== 'weatherstack') {
        return (
            <Card className="border-amber-500/40">
                <CardHeader>
                    <CardTitle>Comparação de clima</CardTitle>
                    <CardDescription>
                        A comparação só aplica a consultas de tipo «Clima».
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    const wa = asWeather(a);
    const wb = asWeather(b);

    const labelA = wa.location_name;
    const labelB = wb.location_name;
    const sameDay = sameCalendarDay(a.created_at, b.created_at);

    const rowsCompare: {
        metric: string;
        left: ReactNode;
        right: ReactNode;
    }[] = [
        {
            metric: 'Guardado em',
            left: new Date(a.created_at).toLocaleString(),
            right: new Date(b.created_at).toLocaleString(),
        },
        {
            metric: 'Consulta (texto)',
            left: a.input_summary,
            right: b.input_summary,
        },
        {
            metric: 'Local',
            left: `${wa.location_name}, ${wa.country}`,
            right: `${wb.location_name}, ${wb.country}`,
        },
        {
            metric: 'Região',
            left: wa.region,
            right: wb.region,
        },
        {
            metric: 'Temperatura',
            left: `${wa.temperature}°`,
            right: `${wb.temperature}°`,
        },
        {
            metric: 'Sensação térmica',
            left: `${wa.feels_like}°`,
            right: `${wb.feels_like}°`,
        },
        {
            metric: 'Estado',
            left: (
                <WeatherConditionVisual
                    icons={listWeatherIconUrls(wa.weather_icons)}
                    description={wa.weather_description}
                />
            ),
            right: (
                <WeatherConditionVisual
                    icons={listWeatherIconUrls(wb.weather_icons)}
                    description={wb.weather_description}
                />
            ),
        },
        {
            metric: 'Humidade',
            left: `${wa.humidity_percent}%`,
            right: `${wb.humidity_percent}%`,
        },
        {
            metric: 'Vento',
            left: `${wa.wind_speed} ${wa.wind_direction}`,
            right: `${wb.wind_speed} ${wb.wind_direction}`,
        },
        {
            metric: 'Pressão',
            left: String(wa.pressure),
            right: String(wb.pressure),
        },
        {
            metric: 'Observação (API)',
            left: wa.observation_time,
            right: wb.observation_time,
        },
    ];

    return (
        <Card>
            <CardHeader className="space-y-3 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
                <div className="space-y-1.5">
                    <CardTitle>Comparar consultas de clima guardadas</CardTitle>
                    <CardDescription>
                        {sameDay ? (
                            <>
                                Mesmo dia civil (
                                {new Date(a.created_at).toLocaleDateString()}).
                                Dados tal como foram guardados.
                            </>
                        ) : (
                            <>
                                <span className="text-amber-700 dark:text-amber-400">
                                    Datas de gravação diferentes
                                </span>{' '}
                                — a tabela compara na mesma os valores
                                armazenados em cada momento.
                            </>
                        )}
                    </CardDescription>
                </div>
                {onClearSelection ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={onClearSelection}
                    >
                        Limpar seleção
                    </Button>
                ) : null}
            </CardHeader>
            <CardContent className="overflow-x-auto px-0 sm:px-6">
                <div className="min-w-[28rem] px-6 sm:min-w-0 sm:px-0">
                    <table className="w-full border-collapse text-left text-sm">
                        <caption className="sr-only">
                            Comparação de clima entre {labelA} e {labelB}
                        </caption>
                        <thead>
                            <tr className="border-b">
                                <th
                                    scope="col"
                                    className="text-muted-foreground p-2 font-medium"
                                >
                                    Métrica
                                </th>
                                <th
                                    scope="col"
                                    className="text-muted-foreground p-2 font-medium"
                                >
                                    {labelA}
                                </th>
                                <th
                                    scope="col"
                                    className="text-muted-foreground p-2 font-medium"
                                >
                                    {labelB}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rowsCompare.map((r) => (
                                <tr
                                    key={r.metric}
                                    className="border-border hover:bg-muted/50 border-b"
                                >
                                    <th
                                        scope="row"
                                        className="text-muted-foreground p-2 font-normal"
                                    >
                                        {r.metric}
                                    </th>
                                    <td className="p-2 align-top">{r.left}</td>
                                    <td className="p-2 align-top">{r.right}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
