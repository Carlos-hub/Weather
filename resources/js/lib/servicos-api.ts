export function getCsrfToken(): string {
    return (
        document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
            ?.content ?? ''
    );
}

export function getXsrfToken(): string {
    const row = document.cookie.split('; ').find((r) => r.startsWith('XSRF-TOKEN='));
    if (!row) {
        return '';
    }
    return decodeURIComponent(row.split('=').slice(1).join('='));
}

export async function fetchWithCsrf(
    input: RequestInfo | URL,
    init: RequestInit = {},
): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');

    const xsrf = getXsrfToken();
    if (xsrf) {
        headers.set('X-XSRF-TOKEN', xsrf);
    }

    const method = (init.method ?? 'GET').toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        const csrf = getCsrfToken();
        if (csrf) {
            headers.set('X-CSRF-TOKEN', csrf);
        }
    }

    return fetch(input, {
        ...init,
        headers,
        credentials: 'same-origin',
    });
}
