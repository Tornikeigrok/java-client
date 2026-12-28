import { apiRequest, type ApiError } from '@/lib/utils/api-request';

const fetchMock = vi.fn();

// Minimal stand-in for a fetch Response; `body` of undefined simulates a non-JSON reply.
const respond = (status: number, body?: unknown) =>
    fetchMock.mockResolvedValueOnce({
        ok: status >= 200 && status < 300,
        status,
        json: body === undefined ? () => Promise.reject(new SyntaxError('Unexpected end of JSON')) : () => Promise.resolve(body),
    });

const catchError = (promise: Promise<unknown>) => promise.then(() => { throw new Error('expected a rejection'); }, (e: ApiError) => e);

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('apiRequest: request', () => {
    it('sends JSON to the backend with cookies included', async () => {
        respond(200, {});

        await apiRequest('/api/auth/login', 'POST', { email: 'jane@example.com' });

        expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/api/auth/login', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'jane@example.com' }),
        });
    });

    it('sends no body when none is given', async () => {
        respond(200, {});

        await apiRequest('/api/me', 'GET');

        expect(fetchMock.mock.calls[0][1].body).toBeNull();
    });

    // Turning a form into JSON gives "{}" and loses its files. Naming a content type leaves out the boundary the server needs.
    it('sends a form untouched, and leaves its content type to the browser', async () => {
        respond(201);
        const form = new FormData();
        form.append('photo', new File(['x'], 'kitchen.jpg', { type: 'image/jpeg' }));

        await apiRequest('/api/bookings/schedule', 'POST', form);

        const init = fetchMock.mock.calls[0][1];
        expect(init.body).toBe(form);
        expect(init.headers).toBeUndefined();
        expect(init).toMatchObject({ method: 'POST', credentials: 'include' });
    });
});

describe('apiRequest: success', () => {
    it('resolves with the parsed response body', async () => {
        respond(200, { email: 'jane@example.com', verified: true });

        await expect(apiRequest('/api/auth/login', 'POST', {})).resolves.toEqual({ email: 'jane@example.com', verified: true });
    });
});

describe('apiRequest: failure', () => {
    it('rejects with the status, error and code from the server', async () => {
        respond(409, { message: 'Email already registered', error: 'Conflict', code: 'EMAIL_TAKEN' });

        const error = await catchError(apiRequest('/api/auth/register', 'POST', {}));

        expect(error).toBeInstanceOf(Error);
        expect(error).toMatchObject({ message: 'Email already registered', status: 409, error: 'Conflict', code: 'EMAIL_TAKEN' });
    });

    it('reads the reason from a problem detail', async () => {
        respond(400, { title: 'Bad Request', status: 400, detail: 'Choose a time in the future', code: 'BAD_REQUEST' });

        expect(await catchError(apiRequest('/api/bookings/reschedule', 'POST', {}))).toMatchObject({
            message: 'Choose a time in the future', status: 400, code: 'BAD_REQUEST',
        });
    });

    it('falls back to the error field when there is no message', async () => {
        respond(401, { error: 'Unauthorized' });

        expect((await catchError(apiRequest('/api/auth/login', 'POST', {}))).message).toBe('Unauthorized');
    });

    it('still rejects with the status when the body is not JSON', async () => {
        respond(502);

        const error = await catchError(apiRequest('/api/auth/login', 'POST', {}));

        expect(error).toMatchObject({ message: 'Request failed with status 502', status: 502 });
    });

    it('passes network failures through without a status', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

        const error = await catchError(apiRequest('/api/auth/login', 'POST', {}));

        expect(error).toBeInstanceOf(TypeError);
        expect(error.status).toBeUndefined();
    });
});
