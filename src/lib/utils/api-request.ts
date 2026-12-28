type methodTypes = 'POST' | 'GET' | 'DELETE' | 'PATCH' | 'PUT';

export type ApiError = Error & { status?: number, error?: string, code?: string };

const baseUrl = import.meta.env.PROD ? 'https://api.dwellody.com' : 'http://localhost:3001';

/**
 * 
 * @param path - The specific backend endpoint 
 * @param method - API method
 * @param body - optional, as some methods may not need to send body
 */
export async function apiRequest<T>(path: string, method: methodTypes, body?: unknown): Promise<T> {
        if (path.includes("/")) {
            // throw error
        }

        const isForm = body instanceof FormData;

        const res = await fetch(`${baseUrl}${path}`, {
           method,
           credentials: 'include',
           headers: isForm ? undefined : { 'Content-Type': 'application/json' },
           body: isForm ? body : body ? JSON.stringify(body) : null,
        });

        const status = res.status;
        const data = await res.json().catch(() => {});

        if (!res.ok) {
            const err = new Error(
                data?.message || data?.detail || data?.error || `Request failed with status ${status}`
            ) as ApiError;
            err.status = status;
            err.error = data?.error;
            err.code = data?.code;
            throw err;
        }

    return data as T;
}
