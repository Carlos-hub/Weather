import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CardFooter } from '@/components/ui/card';

type Props = {
    /** Sem `<form>` nativo: a consulta é só via JS (evita navegação GET do browser). */
    onConsult: () => void | Promise<void>;
    submitLabel: string;
    submitPendingLabel: string;
    isSubmitting: boolean;
    onSave: () => void;
    saveDisabled: boolean;
    saveBusy: boolean;
    saveLabel?: string;
};

export function ConsultaFormFooter({
    onConsult,
    submitLabel,
    submitPendingLabel,
    isSubmitting,
    onSave,
    saveDisabled,
    saveBusy,
    saveLabel = 'Guardar resultado',
}: Props) {
    return (
        <CardFooter className="flex flex-wrap gap-2">
            <Button
                type="button"
                className="shrink-0"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                onClick={() => {
                    if (isSubmitting) {
                        return;
                    }

                    void onConsult();
                }}
            >
                {isSubmitting ? (
                    <>
                        <Loader2
                            className="size-4 animate-spin"
                            aria-hidden
                        />
                        {submitPendingLabel}
                    </>
                ) : (
                    submitLabel
                )}
            </Button>
            <Button
                type="button"
                variant="secondary"
                className="shrink-0"
                onClick={onSave}
                disabled={saveDisabled}
                aria-busy={saveBusy}
            >
                {saveBusy ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                    <Save className="size-4" aria-hidden />
                )}
                {saveLabel}
            </Button>
        </CardFooter>
    );
}
