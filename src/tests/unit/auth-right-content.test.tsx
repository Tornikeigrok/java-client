import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthRightContent } from '@/components/auth/auth-right-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_ERRORS, LOGIN_RIGHT, REGISTER_RIGHT } from '@/components/auth/constants/auth-constants';
import { renderWithProviders } from '../utils/render';

const fetchMock = vi.fn();

// Queues one server reply; the form only ever makes a single request per submit.
const respond = (status: number, body: unknown = {}) =>
    fetchMock.mockResolvedValueOnce({
        ok: status >= 200 && status < 300,
        status,
        json: () => Promise.resolve(body),
    });

const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

const goToRegister = async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.newHereLink }));
    return user;
};

const signIn = async ({ email = 'jane@example.com', password = 'correct-horse' } = {}) => {
    const user = userEvent.setup();
    if (email) await user.type(screen.getByLabelText('Email'), email);
    if (password) await user.type(screen.getByLabelText('Password'), password);
    await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));
    return user;
};

const createAccount = async ({ fullName = 'Jane Doe', email = 'jane@example.com', password = 'correct-horse' } = {}) => {
    const user = await goToRegister();
    if (fullName) await user.type(screen.getByLabelText('Full name'), fullName);
    if (email) await user.type(screen.getByLabelText('Email'), email);
    if (password) await user.type(screen.getByLabelText('Password'), password);
    await user.click(screen.getByRole('button', { name: REGISTER_RIGHT.submit }));
    return user;
};

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    renderWithProviders(<AuthRightContent />);
});

afterEach(() => vi.unstubAllGlobals());

describe('AuthRightContent: top bar', () => {
    it('links the wordmark and "Back to site" home', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Back to site' })).toHaveAttribute('href', '/');
    });
});

describe('AuthRightContent: login (default)', () => {
    it('starts on the sign-in form', () => {
        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.body)).toBeInTheDocument();
    });

    it('has an email field that password managers recognise', () => {
        const email = screen.getByLabelText('Email');
        expect(email).toHaveAttribute('type', 'email');
        expect(email).toHaveAttribute('autocomplete', 'email');
    });

    it('has a hidden password field for an existing password', () => {
        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('type', 'password');
        // current-password tells password managers to fill the saved one, not suggest a new one.
        expect(password).toHaveAttribute('autocomplete', 'current-password');
    });

    it('leaves validation to the app instead of the browser', () => {
        // Native validation would block the submit before the app's own messages can show.
        expect(screen.getByRole('button', { name: LOGIN_RIGHT.submit }).closest('form')).toHaveAttribute('novalidate');
        expect(screen.getByLabelText('Email')).not.toBeRequired();
        expect(screen.getByLabelText('Password')).not.toBeRequired();
    });

    it('links to password recovery', () => {
        expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
    });

    it('has a submit button', () => {
        expect(screen.getByRole('button', { name: LOGIN_RIGHT.submit })).toHaveAttribute('type', 'submit');
    });

    it('does not show register-only fields', () => {
        expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: REGISTER_RIGHT.submit })).not.toBeInTheDocument();
    });

    it('has a show-password button that does not submit the form', () => {
        // type="button" matters: a plain <button> inside a form defaults to submit.
        expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('type', 'button');
    });
});

describe('AuthRightContent: login validation', () => {
    it('shows an error under each empty field and sends nothing', async () => {
        await signIn({ email: '', password: '' });

        expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
        expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a malformed email', async () => {
        await signIn({ email: 'jane@' });

        expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('marks invalid fields and links them to their message for screen readers', async () => {
        await signIn({ email: '', password: '' });

        const email = screen.getByLabelText('Email');
        await screen.findByText('Please enter a valid email address.');
        expect(email).toHaveAttribute('aria-invalid', 'true');
        expect(email).toHaveAccessibleDescription('Please enter a valid email address.');

        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('aria-invalid', 'true');
        expect(password).toHaveAccessibleDescription('Please enter your password.');
    });

    it('leaves valid fields unmarked', () => {
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-describedby');
    });

    it('clears a field error once the value is fixed', async () => {
        const user = await signIn({ email: 'jane' });
        await screen.findByText('Please enter a valid email address.');

        await user.type(screen.getByLabelText('Email'), '@example.com');

        expect(screen.queryByText('Please enter a valid email address.')).not.toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'false');
    });
});

describe('AuthRightContent: login submit', () => {
    it('posts the credentials to the login endpoint', async () => {
        respond(200, { email: 'jane@example.com' });

        await signIn();

        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/auth\/login$/);
        expect(fetchMock.mock.calls[0][1].method).toBe('POST');
        expect(sentBody()).toEqual({ email: 'jane@example.com', password: 'correct-horse' });
    });

    it('disables the button and shows progress while the request runs', async () => {
        fetchMock.mockReturnValueOnce(new Promise(() => {}));

        await signIn();

        const button = await screen.findByRole('button', { name: LOGIN_RIGHT.submitting });
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
    });

    it('shows no alert after a successful sign-in', async () => {
        respond(200, { email: 'jane@example.com' });

        await signIn();

        expect(await screen.findByRole('button', { name: LOGIN_RIGHT.submit })).toBeEnabled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});

describe('AuthRightContent: login server errors', () => {
    it.each([
        [400, AUTH_ERRORS.invalidCredentials],
        [401, AUTH_ERRORS.invalidCredentials],
        [429, AUTH_ERRORS.tooManyAttempts],
        [500, AUTH_ERRORS.generic],
        [503, AUTH_ERRORS.generic],
    ])('maps a %i response to a friendly message', async (status, message) => {
        respond(status);

        await signIn();

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
    });

    it('explains when the server cannot be reached', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

        await signIn();

        expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERRORS.network);
    });

    it('never shows raw server text to the user', async () => {
        respond(500, { message: 'NullPointerException at AuthService.java:42' });

        await signIn();

        expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERRORS.generic);
        expect(screen.queryByText(/NullPointerException/)).not.toBeInTheDocument();
    });

    it('clears the alert when a retry succeeds', async () => {
        respond(401);
        const user = await signIn();
        await screen.findByRole('alert');

        respond(200, { email: 'jane@example.com' });
        await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));

        await vi.waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    });
});

describe('AuthRightContent: register', () => {
    it('switches to the register form', async () => {
        await goToRegister();

        expect(screen.getByRole('heading', { level: 1, name: /^create account\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(REGISTER_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: /^sign in\.?$/i })).not.toBeInTheDocument();
    });

    it('has name, email and password fields', async () => {
        await goToRegister();

        expect(screen.getByLabelText('Full name')).toHaveAttribute('autocomplete', 'name');
        expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    });

    it('leaves validation to the app instead of the browser', async () => {
        await goToRegister();
        expect(screen.getByRole('button', { name: REGISTER_RIGHT.submit }).closest('form')).toHaveAttribute('novalidate');
    });

    it('asks password managers to suggest a new password', async () => {
        await goToRegister();
        expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'new-password');
    });

    it('links the password hint to the field for screen readers', async () => {
        await goToRegister();
        expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(REGISTER_RIGHT.passwordHint);
    });

    it('links to the terms and privacy policy', async () => {
        await goToRegister();
        expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
        expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
    });

    it('has a submit button and no forgot-password link', async () => {
        await goToRegister();
        expect(screen.getByRole('button', { name: REGISTER_RIGHT.submit })).toHaveAttribute('type', 'submit');
        expect(screen.queryByRole('link', { name: 'Forgot password?' })).not.toBeInTheDocument();
    });

    it('switches back to sign in', async () => {
        const user = await goToRegister();

        await user.click(screen.getByRole('button', { name: REGISTER_RIGHT.haveAccountLink }));

        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument();
    });
});

describe('AuthRightContent: register validation', () => {
    it('shows an error under each empty field and sends nothing', async () => {
        await createAccount({ fullName: '', email: '', password: '' });

        expect(await screen.findByText('Your name must be at least 3 characters.')).toBeInTheDocument();
        expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
        expect(screen.getByText('Your password must be at least 8 characters.')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('keeps the password hint and adds the error to its description', async () => {
        await createAccount({ password: 'short' });

        await screen.findByText('Your password must be at least 8 characters.');
        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('aria-invalid', 'true');
        expect(password).toHaveAccessibleDescription(`${REGISTER_RIGHT.passwordHint} Your password must be at least 8 characters.`);
    });

    it('rejects passwords longer than 72 characters', async () => {
        await createAccount({ password: 'a'.repeat(73) });

        expect(await screen.findByText('Your password must be 72 characters or fewer.')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });
});

describe('AuthRightContent: register submit', () => {
    it('posts the trimmed details to the register endpoint', async () => {
        respond(201, { email: 'jane@example.com' });

        await createAccount({ fullName: '  Jane Doe  ' });

        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/auth\/register$/);
        expect(sentBody()).toEqual({ fullName: 'Jane Doe', email: 'jane@example.com', password: 'correct-horse' });
    });

    it('disables the button and shows progress while the request runs', async () => {
        fetchMock.mockReturnValueOnce(new Promise(() => {}));

        await createAccount();

        expect(await screen.findByRole('button', { name: REGISTER_RIGHT.submitting })).toBeDisabled();
    });

    it.each([
        [409, AUTH_ERRORS.emailTaken],
        [429, AUTH_ERRORS.tooManyAttempts],
        // A 401 on register is not a credentials problem, so it must not say "incorrect password".
        [401, AUTH_ERRORS.generic],
        [500, AUTH_ERRORS.generic],
    ])('maps a %i response to a friendly message', async (status, message) => {
        respond(status);

        await createAccount();

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
    });

    it('explains when the server cannot be reached', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

        await createAccount();

        expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERRORS.network);
    });

    it('drops a sign-in error when switching to register', async () => {
        respond(401);
        await signIn();
        await screen.findByRole('alert');

        await goToRegister();

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
