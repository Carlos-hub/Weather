import type { LucideIcon } from 'lucide-react';

type Props = {
    id: string;
    title: string;
    icon?: LucideIcon;
};

export function PageSectionHeading({ id, title, icon: Icon }: Props) {
    return (
        <div className="flex items-center gap-2">
            {Icon ? (
                <Icon
                    className="text-muted-foreground size-5 shrink-0"
                    aria-hidden
                />
            ) : null}
            <h2 id={id} className="text-lg font-medium tracking-tight">
                {title}
            </h2>
        </div>
    );
}
