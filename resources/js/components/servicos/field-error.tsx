type Props = {
    id: string;
    message: string | null | undefined;
};

export function FieldError({ id, message }: Props) {
    if (!message) {
        return null;
    }

    return (
        <p id={id} className="text-destructive text-sm" role="alert">
            {message}
        </p>
    );
}
