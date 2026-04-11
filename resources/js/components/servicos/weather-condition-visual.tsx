import { CloudSun } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type Props = {
    icons: string[];
    description: string;
    className?: string;
    /** Conteúdo quando não há URL de ícone (ex.: dados antigos). */
    fallback?: ReactNode;
};

const triggerButtonClass =
    'border-border bg-background inline-flex shrink-0 rounded-md border p-1 shadow-xs ' +
    'hover:bg-muted/60 focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none';

export function WeatherConditionVisual({
    icons,
    description,
    className,
    fallback,
}: Props) {
    const src = icons[0];
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        setImgFailed(false);
    }, [src]);

    const label = description || 'Condição meteorológica';

    if (!src || imgFailed) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        type="button"
                        className={cn(triggerButtonClass, className)}
                        aria-label={label}
                    >
                        {fallback ?? (
                            <CloudSun
                                className="text-muted-foreground size-10 p-1.5"
                                aria-hidden
                            />
                        )}
                    </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-left">
                    {description || 'Condição meteorológica'}
                </TooltipContent>
            </Tooltip>
        );
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button
                    type="button"
                    className={cn(triggerButtonClass, className)}
                    aria-label={label}
                >
                    <img
                        src={src}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 object-contain"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                    />
                </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-left">
                {description || 'Condição meteorológica'}
            </TooltipContent>
        </Tooltip>
    );
}
