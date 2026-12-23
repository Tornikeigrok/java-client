// Email verification across the real app shell: login, RequireAuth, dashboard header and settings. Only fetch is mocked.
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { Login } from '@/components/auth/login';
import { RequireAuth } from '@/components/auth/require-auth';
import { LOGIN_RIGHT } from '@/components/auth/constants/auth-constants';
import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { DashboardHeader } from '@/components/dashboard/components/dashboard-header';
import { LOGOUT_ENDPOINT } from '@/components/dashboard/constants/dashboard-header-constants';
import { Settings } from '@/components/settings/settings';
import {
    EMAIL_CODE_COPY as COPY,
    SEND_CODE_ENDPOINT,
    SESSION_COPY,
    SETTINGS_ROWS,
    VERIFICATION_COPY,
    VERIFY_EMAIL_ENDPOINT,
} from '@/components/settings/constants/settings-constants';
import { renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

const jane: SignInResponse = { ...testUser, verified: false };
const omar: SignInResponse = { id: 2, email: 'omar@example.com', firstName: 'Omar', lastName: 'Reyes', verified: false };

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

// Who the server says is signed in.
const serverUser = (user: SignInResponse) => {
    routes['/api/auth/validate'] = [200, user];
    routes['/api/auth/login'] = [200, user];
};

// Without a session the server rejects the check, so /signin shows its form instead of skipping ahead.
const endSession = () => { routes['/api/auth/validate'] = [401, { message: 'Unauthorized' }]; };

// Each call is a fresh page load: new router, new query cache. sessionStorage survives, as in a browser tab.
const loadApp = (route = '/dashboard/settings') =>
    renderWithProviders(
        <Routes>
            <Route path='/signin' element={<Login />} />
            <Route element={<RequireAuth />}>
                <Route element={<DashboardHeader />}>
                    <Route path='/dashboard' element={<p>Dashboard home</p>} />
                    <Route path='/dashboard/settings' element={<Settings />} />
                </Route>
            </Route>
        </Routes>,
        { route },
    );

const openWindow = async () => {
    await userEvent.click(await screen.findByRole('button', { name: COPY.open }));
    return screen.findByLabelText(COPY.inputLabel);
};

const lockOut = async () => {
    routes[VERIFY_EMAIL_ENDPOINT] = [429, { message: 'Too many requests' }];
    await userEvent.type(await openWindow(), '111111');
    await screen.findByText(COPY.errors.tooManyAttempts);
};

const logOut = async () => {
    endSession();
    await userEvent.click(await screen.findByRole('button', { name: SESSION_COPY.logout }));
    await screen.findByRole('button', { name: LOGIN_RIGHT.submit });
};

const logInAndOpenSettings = async (user: SignInResponse) => {
    await userEvent.type(await screen.findByLabelText('Email'), user.email);
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
    serverUser(user);
    await userEvent.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));
    await screen.findByText('Dashboard home');
    await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
};

const accountMenu = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Account menu' }));
    return within(await screen.findByRole('menu'));
};

const verificationRow = async () =>
    within(await screen.findByRole('region', { name: SETTINGS_ROWS.verification.title }));

beforeEach(() => {
    routes = {
        [LOGOUT_ENDPOINT]: [200],
        [SEND_CODE_ENDPOINT]: [200],
        [VERIFY_EMAIL_ENDPOINT]: [200],
    };
    fetchMock = stubFetch(routes);
    serverUser(jane);
});

afterEach(() => vi.unstubAllGlobals());

describe('Email verification in the app: success', () => {
    it('goes from login to a verified account', async () => {
        endSession();
        loadApp('/signin');
        await logInAndOpenSettings(jane);
        expect((await verificationRow()).getByText(VERIFICATION_COPY.pending)).toBeInTheDocument();

        await userEvent.type(await openWindow(), '012345');
        await userEvent.click(await screen.findByRole('button', { name: COPY.done }));

        const row = await verificationRow();
        expect(row.getByText(VERIFICATION_COPY.verified)).toBeInTheDocument();
        expect(row.queryByRole('button', { name: COPY.open })).not.toBeInTheDocument();
        expect(callsTo(fetchMock, SEND_CODE_ENDPOINT)).toHaveLength(1);
        expect(callsTo(fetchMock, VERIFY_EMAIL_ENDPOINT)).toEqual([['POST', { code: '012345' }]]);
    });

    it('updates the account menu in the header without a refresh', async () => {
        loadApp();
        await userEvent.type(await openWindow(), '012345');
        await userEvent.click(await screen.findByRole('button', { name: COPY.done }));

        const menu = await accountMenu();
        expect(menu.getByText('Verified account')).toBeInTheDocument();
        expect(menu.queryByText('Verify your email to book visits')).not.toBeInTheDocument();
    });

    it('is still verified after visiting another page and after a refresh', async () => {
        const page = loadApp();
        await userEvent.type(await openWindow(), '012345');
        await userEvent.click(await screen.findByRole('button', { name: COPY.done }));
        serverUser({ ...jane, verified: true });

        await userEvent.click(screen.getByRole('link', { name: 'Overview' }));
        await screen.findByText('Dashboard home');
        await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
        expect((await verificationRow()).getByText(VERIFICATION_COPY.verified)).toBeInTheDocument();

        page.unmount();
        loadApp();
        expect((await verificationRow()).getByText(VERIFICATION_COPY.verified)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: COPY.open })).not.toBeInTheDocument();
    });
});

describe('Email verification in the app: failure', () => {
    it('changes nothing on the page or in the header after a wrong code', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [403, { message: 'Invalid code' }];
        loadApp();
        await userEvent.type(await openWindow(), '111111');
        expect(await screen.findByRole('alert')).toHaveTextContent(COPY.errors.invalidCode);
        await userEvent.keyboard('{Escape}');

        expect((await verificationRow()).getByText(VERIFICATION_COPY.pending)).toBeInTheDocument();
        expect((await accountMenu()).getByText('Verify your email to book visits')).toBeInTheDocument();
    });
});

describe('Email verification in the app: lock after too many attempts', () => {
    it('survives a page refresh, with its message and without another email', async () => {
        const page = loadApp();
        await lockOut();
        page.unmount();

        loadApp();

        expect(await openWindow()).toBeDisabled();
        expect(screen.getByRole('alert')).toHaveTextContent(COPY.errors.tooManyAttempts);
        expect(callsTo(fetchMock, SEND_CODE_ENDPOINT)).toHaveLength(1);
    });

    it('survives logging out and back in to the same account', async () => {
        loadApp();
        await lockOut();
        await userEvent.keyboard('{Escape}');
        await logOut();
        await logInAndOpenSettings(jane);

        expect(await openWindow()).toBeDisabled();
        expect(callsTo(fetchMock, SEND_CODE_ENDPOINT)).toHaveLength(1);
    });

    it('does not carry over to another account on the same tab, and is still there for the first', async () => {
        loadApp();
        await lockOut();
        await userEvent.keyboard('{Escape}');
        await logOut();

        await logInAndOpenSettings(omar);
        expect(await openWindow()).toBeEnabled();
        expect(screen.getByRole('dialog')).toHaveAccessibleDescription(expect.stringContaining(omar.email));
        await waitFor(() => expect(callsTo(fetchMock, SEND_CODE_ENDPOINT)).toHaveLength(2));
        await userEvent.keyboard('{Escape}');
        await logOut();

        await logInAndOpenSettings(jane);
        expect(await openWindow()).toBeDisabled();
    });
});
