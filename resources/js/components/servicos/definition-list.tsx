import type { ReactNode } from 'react';

export type DefinitionListItem = {
    term: string;
    description: ReactNode;
    emphasizeDescription?: boolean;
};

type Props = {
    items: DefinitionListItem[];
};

export function DefinitionList({ items }: Props) {
    return (
        <dl className="border-border bg-muted/40 grid gap-2 rounded-lg border p-4 text-sm">
            {items.map(({ term, description, emphasizeDescription }) => (
                <div key={term}>
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd
                        className={
                            emphasizeDescription ? 'font-medium' : undefined
                        }
                    >
                        {description}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
