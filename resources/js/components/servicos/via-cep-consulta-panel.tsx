import { MapPin } from 'lucide-react';
import { useCallback, useId, useState } from 'react';
import { toast } from 'sonner';
import { ConsultaFormFooter } from '@/components/servicos/consulta-form-footer';
import { DefinitionList } from '@/components/servicos/definition-list';
import { FieldError } from '@/components/servicos/field-error';
import { PageSectionHeading } from '@/components/servicos/page-section-heading';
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
import type { ViaCepPayload } from '@/types/servicos-consultas';

type Props = {
    onSaved: () => void;
    /** Chamado após resposta bem-sucedida da API (ex.: preencher cidade no painel de clima). */
    onLookupSuccess?: (payload: ViaCepPayload) => void;
};

export function ViaCepConsultaPanel({ onSaved, onLookupSuccess }: Props) {
    const sectionId = useId();
    const [cepInput, setCepInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<ViaCepPayload | null>(null);
    const [saveBusy, setSaveBusy] = useState(false);

    const executeConsulta = useCallback(async () => {
        setError(null);
        setData(null);
        const raw = cepInput.trim();

        if (!raw) {
            setError('Informe um CEP.');

            return;
        }

        setLoading(true);

        try {
            const res = await fetchWithCsrf(
                `/servicos/viacep/${encodeURIComponent(raw)}`,
            );
            const body = (await res.json()) as Record<string, unknown>;

            if (!res.ok) {
                setError(
                    typeof body.message === 'string'
                        ? body.message
                        : 'Não foi possível consultar o CEP.',
                );

                return;
            }

            const payload = body as ViaCepPayload;
            setData(payload);
            onLookupSuccess?.(payload);
        } catch {
            setError('Erro de rede ao consultar o ViaCEP.');
        } finally {
            setLoading(false);
        }
    }, [cepInput, onLookupSuccess]);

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
                    type: 'viacep',
                    input: cepInput.trim(),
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
                icon={MapPin}
                title="Endereço por CEP"
            />
            <Card>
                <CardHeader>
                    <CardTitle>ViaCEP</CardTitle>
                    <CardDescription>
                        CEP com 8 dígitos (hífen opcional). Os dados vêm da API
                        pública{' '}
                        <a
                            href="https://viacep.com.br/"
                            className="text-primary underline-offset-4 hover:underline"
                            target="_blank"
                            rel="noreferrer"
                        >
                            ViaCEP
                        </a>
                        .
                    </CardDescription>
                </CardHeader>
                <div className="flex flex-col">
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cep-input">CEP</Label>
                            <Input
                                id="cep-input"
                                name="cep"
                                inputMode="numeric"
                                autoComplete="postal-code"
                                placeholder="Ex.: 01001-000"
                                value={cepInput}
                                onChange={(e) => setCepInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) {
                                        return;
                                    }

                                    e.preventDefault();
                                    void executeConsulta();
                                }}
                                aria-invalid={Boolean(error)}
                                aria-describedby={
                                    error ? 'cep-error' : undefined
                                }
                            />
                            <FieldError id="cep-error" message={error} />
                        </div>
                        {data ? (
                            <DefinitionList
                                items={[
                                    {
                                        term: 'CEP',
                                        description: data.cep,
                                        emphasizeDescription: true,
                                    },
                                    {
                                        term: 'Logradouro',
                                        description: data.logradouro,
                                    },
                                    {
                                        term: 'Bairro / Cidade',
                                        description: `${data.bairro} — ${data.localidade} / ${data.uf}`,
                                    },
                                ]}
                            />
                        ) : null}
                    </CardContent>
                    <ConsultaFormFooter
                        onConsult={executeConsulta}
                        submitLabel="Consultar"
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
