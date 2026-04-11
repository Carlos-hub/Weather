import { CloudSun } from 'lucide-react';
import { useCallback, useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { ConsultaFormFooter } from '@/components/servicos/consulta-form-footer';
import { DefinitionList } from '@/components/servicos/definition-list';
import { FieldError } from '@/components/servicos/field-error';
import { nativeSelectClassName } from '@/components/servicos/native-select-classes';
import { PageSectionHeading } from '@/components/servicos/page-section-heading';
import { WeatherConditionVisual } from '@/components/servicos/weather-condition-visual';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchWithCsrf } from '@/lib/servicos-api';
import { cn } from '@/lib/utils';
import { listWeatherIconUrls } from '@/lib/weather-icon-urls';
import type { WeatherPayload } from '@/types/servicos-consultas';

export type WeatherCitySuggestionFromCep = {
    query: string;
};

type Props = {
    onSaved: () => void;
    /** Preenchimento do campo «Local» após consulta ViaCEP bem-sucedida. */
    citySuggestionFromCep?: WeatherCitySuggestionFromCep | null;
};

export function WeatherConsultaPanel({
    onSaved,
    citySuggestionFromCep,
}: Props) {
    const sectionId = useId();
    const [cityQuery, setCityQuery] = useState('');
    const [units, setUnits] = useState<'m' | 's' | 'f' | ''>('');
    /** Vazio = não enviar `language` (igual ao típico `tinker`/curl); plano grátis evita 605 + 2º pedido. */
    const [language, setLanguage] = useState<'en' | 'es' | 'pt' | ''>('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<WeatherPayload | null>(null);
    const [saveBusy, setSaveBusy] = useState(false);

    useEffect(() => {
        if (!citySuggestionFromCep) {
            return;
        }

        setCityQuery(citySuggestionFromCep.query);
    }, [citySuggestionFromCep]);

    const executeConsulta = useCallback(async () => {
        setError(null);
        setData(null);
        const q = cityQuery.trim();

        if (!q) {
            setError('Informe o nome da cidade ou local.');

            return;
        }

        setLoading(true);

        try {
            const params = new URLSearchParams({ query: q });

            if (units) {
                params.set('units', units);
            }

            if (language) {
                params.set('language', language);
            }

            const res = await fetchWithCsrf(`/servicos/clima?${params.toString()}`);
            const body = (await res.json()) as Record<string, unknown>;

            if (!res.ok) {
                setError(
                    typeof body.message === 'string'
                        ? body.message
                        : 'Não foi possível consultar o clima.',
                );

                return;
            }

            setData(body as unknown as WeatherPayload);
        } catch {
            setError('Erro de rede ao consultar o clima.');
        } finally {
            setLoading(false);
        }
    }, [cityQuery, units, language]);

    const salvar = async () => {
        if (!data) {
            return;
        }

        setSaveBusy(true);

        try {
            const res = await fetchWithCsrf('/servicos/consultas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'weatherstack',
                    input: cityQuery.trim(),
                    payload: data,
                }),
            });
            const body = (await res.json()) as { message?: string };

            if (!res.ok) {
                toast.error(
                    typeof body.message === 'string'
                        ? body.message
                        : 'Falha ao guardar.',
                );

                return;
            }

            toast.success(body.message ?? 'Consulta guardada.');
            onSaved();
        } catch {
            toast.error('Erro de rede ao guardar.');
        } finally {
            setSaveBusy(false);
        }
    };

    return (
        <section
            aria-labelledby={sectionId}
            className="flex flex-col gap-4"
        >
            <PageSectionHeading
                id={sectionId}
                icon={CloudSun}
                title="Clima por cidade"
            />
            <Card>
                <CardHeader>
                    <CardTitle>Clima atual</CardTitle>
                    <CardDescription>
                        Parâmetro obrigatório: cidade ou local (campo «Local»).
                        Opcional: unidades e idioma das descrições (API
                        WeatherStack).
                    </CardDescription>
                </CardHeader>
                <div className="flex flex-col">
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="city-query">Local (cidade)</Label>
                            <Input
                                id="city-query"
                                name="query"
                                autoComplete="address-level2"
                                placeholder="Ex.: Lisboa"
                                value={cityQuery}
                                onChange={(e) => setCityQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) {
                                        return;
                                    }

                                    e.preventDefault();
                                    void executeConsulta();
                                }}
                                aria-invalid={Boolean(error)}
                                aria-describedby={
                                    error ? 'clima-error' : undefined
                                }
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="units-select">
                                    Unidades (opcional)
                                </Label>
                                <select
                                    id="units-select"
                                    name="units"
                                    className={cn(
                                        nativeSelectClassName,
                                        'max-w-xs',
                                    )}
                                    value={units}
                                    onChange={(e) =>
                                        setUnits(
                                            e.target.value as
                                                | 'm'
                                                | 's'
                                                | 'f'
                                                | '',
                                        )
                                    }
                                >
                                    <option value="">
                                        Predefinição da API
                                    </option>
                                    <option value="m">Métrico (°C)</option>
                                    <option value="s">Científico</option>
                                    <option value="f">Fahrenheit</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="language-select">
                                    Idioma das descrições
                                </Label>
                                <select
                                    id="language-select"
                                    name="language"
                                    className={cn(
                                        nativeSelectClassName,
                                        'max-w-xs',
                                    )}
                                    value={language}
                                    onChange={(e) =>
                                        setLanguage(
                                            e.target.value as
                                                | 'en'
                                                | 'es'
                                                | 'pt'
                                                | '',
                                        )
                                    }
                                >
                                    <option value="">
                                        Predefinição da API (recomendado)
                                    </option>
                                    <option value="pt">Português</option>
                                    <option value="en">English</option>
                                    <option value="es">Español</option>
                                </select>
                            </div>
                        </div>
                        <FieldError id="clima-error" message={error} />
                        {data ? (
                            <DefinitionList
                                items={[
                                    {
                                        term: 'Local',
                                        description: (
                                            <>
                                                {data.location_name},{' '}
                                                {data.country}
                                            </>
                                        ),
                                        emphasizeDescription: true,
                                    },
                                    {
                                        term: 'Temperatura',
                                        description: (
                                            <span className="flex flex-wrap items-center gap-2">
                                                <span className="tabular-nums">
                                                    {data.temperature}°
                                                </span>
                                                <WeatherConditionVisual
                                                    icons={listWeatherIconUrls(
                                                        data.weather_icons,
                                                    )}
                                                    description={
                                                        data.weather_description
                                                    }
                                                />
                                            </span>
                                        ),
                                    },
                                    {
                                        term: 'Humidade / vento',
                                        description: (
                                            <>
                                                {data.humidity_percent}% — vento{' '}
                                                {data.wind_speed}{' '}
                                                {data.wind_direction}
                                            </>
                                        ),
                                    },
                                ]}
                            />
                        ) : null}
                    </CardContent>
                    <ConsultaFormFooter
                        onConsult={executeConsulta}
                        submitLabel="Consultar clima"
                        submitPendingLabel="A consultar…"
                        isSubmitting={loading}
                        onSave={salvar}
                        saveDisabled={!data || saveBusy || loading}
                        saveBusy={saveBusy}
                    />
                </div>
            </Card>
        </section>
    );
}
