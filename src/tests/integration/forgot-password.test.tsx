// Runs the real chain (form -> zod -> react-hook-form -> React Query -> apiRequest); only fetch is mocked.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ForgotPassword } from '@/components/auth/forgot-password';
import {
    FORGOT_PASSWORD_DONE,
    FORGOT_PASSWORD_ENDPOINT,
    FORGOT_PASSWORD_REQUEST,
    FORGOT_PASSWORD_RESET,
    RESET_ERRORS,
    RESET_PASSWORD_ENDPOINT,
} from '@/components/auth/constants/auth-constants';
import { renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';

const EMAIL = 'jane@example.com';
let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const requestCode = async () => {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), EMAIL);
    await user.click(screen.getByRole('button', { name: FORGOT_PASSWORD_REQUEST.submit }));
    return user;
};

const submitReset = async (code = '012345', password = 'new-password') => {
    const user = await requestCode();
    await user.type(await screen.findByLabelText(FORGOT_PASSWORD_RESET.codeLabel), code);
    await user.type(screen.getByLabelText(FORGOT_PASSWORD_RESET.passwordLabel), password);
    await user.click(screen.getByRole('button', { name: FORGOT_PASSWORD_RESET.submit }));
    return user;
};

beforeEach(() => {
    routes = { [FORGOT_PASSWORD_ENDPOINT]: [200], [RESET_PASSWORD_ENDPOINT]: [200] };
    fetchMock = stubFetch(routes);
    renderWithProviders(<ForgotPassword />);
});

afterEach(() => vi.unstubAllGlobals());

describe('Forgot password', () => {
    it('rejects an empty email without calling the server', async () => {
        await userEvent.setup().click(screen.getByRole('button', { name: FORGOT_PASSWORD_REQUEST.submit }));

        expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('stays on the email step when too many codes were requested', async () => {
        routes[FORGOT_PASSWORD_ENDPOINT] = [429];
        await requestCode();

        expect(await screen.findByRole('alert')).toHaveTextContent(RESET_ERRORS.tooManyCodes);
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
    });

    it('resets the password, dropping spaces and keeping leading zeros in the code', async () => {
        await submitReset('012 345');

        const link = await screen.findByRole('link', { name: FORGOT_PASSWORD_DONE.signIn });
        expect(link).toHaveAttribute('href', '/signin');
        expect(link).toHaveFocus();
        expect(callsTo(fetchMock, FORGOT_PASSWORD_ENDPOINT)).toEqual([['POST', { email: EMAIL }]]);
        expect(callsTo(fetchMock, RESET_PASSWORD_ENDPOINT)).toEqual([
            ['POST', { email: EMAIL, code: '012345', password: 'new-password' }],
        ]);
    });

    it('checks the code and password before calling the server', async () => {
        await submitReset('123', 'short');

        expect(await screen.findByText('Please enter the 6-digit code.')).toBeInTheDocument();
        expect(screen.getByText('Your password must be at least 8 characters.')).toBeInTheDocument();
        expect(callsTo(fetchMock, RESET_PASSWORD_ENDPOINT)).toEqual([]);
    });

    it.each([
        [403, RESET_ERRORS.invalidCode],
        [429, RESET_ERRORS.tooManyAttempts],
    ])('explains a %i and keeps the form open', async (status, message) => {
        routes[RESET_PASSWORD_ENDPOINT] = [status];
        await submitReset();

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect(screen.getByLabelText(FORGOT_PASSWORD_RESET.codeLabel)).toHaveValue('012345');
    });

    it('holds back resending until the cooldown ends', async () => {
        await requestCode();

        expect(await screen.findByRole('button', { name: new RegExp(FORGOT_PASSWORD_RESET.resendIn) })).toBeDisabled();
    });
});
