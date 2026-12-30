import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { Settings } from '@/components/settings/settings';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { LOGOUT_ENDPOINT } from '@/components/dashboard/constants/dashboard-header-constants';
import {
    BILLING_COPY,
    BILLING_PORTAL_ENDPOINT,
    EMAIL_CODE_COPY,
    POINTS_COPY,
    POINTS_ENDPOINT,
    PROFILE_FIELDS,
    SESSION_COPY,
    SETTINGS_HEADING,
    SETTINGS_META,
    SETTINGS_ROWS,
    VERIFICATION_COPY,
} from '@/components/settings/constants/settings-constants';
import { FEEDBACK_PANEL_COPY } from '@/components/settings/constants/feedback-constants';
import { enter } from '@/components/settings/utils/settings-utils';
import { createTestClient, renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const pageHeading = `${SETTINGS_HEADING.title} ${SETTINGS_HEADING.accent}.`;

// RequireAuth has already cached the user by the time Settings renders.
const renderSettings = ({ user = testUser }: { user?: SignInResponse } = {}) => {
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);

    renderWithProviders(
        <Routes>
            <Route path='/dashboard/settings' element={<Settings />} />
            <Route path='/signin' element={<p>Sign-in page</p>} />
        </Routes>,
        { route: '/dashboard/settings', client },
    );
    return client;
};

const region = (name: string) => within(screen.getByRole('region', { name }));

beforeEach(() => {
    routes = { [LOGOUT_ENDPOINT]: [200, {}], [POINTS_ENDPOINT]: [200, { points: 200, pointsPerVisit: 100, pointsPerWorkplaceVisit: 75, freeVisitAt: 500 }] };
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('enter', () => {
    it('staggers each step by the same delay', () => {
        expect(enter(0)).toEqual({ animationDelay: '0ms' });
        expect(parseInt(enter(2).animationDelay)).toBe(2 * parseInt(enter(1).animationDelay));
    });
});

describe('Settings: loading', () => {
    it('renders nothing until the user is known', () => {
        routes['/api/auth/validate'] = 'never';
        renderWithProviders(<Settings />, { route: '/dashboard/settings' });

        expect(screen.queryByRole('main')).not.toBeInTheDocument();
    });
});

describe('Settings: SEO and structure', () => {
    it('has exactly one h1, the page heading', () => {
        renderSettings();
        const h1s = screen.getAllByRole('heading', { level: 1 });

        expect(h1s).toHaveLength(1);
        expect(h1s[0]).toHaveAccessibleName(pageHeading);
    });

    it('gives each part of the page an h2, in order', () => {
        renderSettings();
        expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
            SETTINGS_ROWS.profile.title,
            SETTINGS_ROWS.points.title,
            SETTINGS_ROWS.verification.title,
            SETTINGS_ROWS.address.title,
            SETTINGS_ROWS.feedback.title,
            SETTINGS_ROWS.stripe_portal.title,
            SETTINGS_ROWS.session.title,
        ]);
    });

    it('labels the main landmark with the page heading', () => {
        renderSettings();
        expect(screen.getByRole('main')).toHaveAccessibleName(pageHeading);
    });

    it('sets the page title and description', async () => {
        renderSettings();
        await waitFor(() => expect(document.title).toBe(SETTINGS_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', SETTINGS_META.description);
    });

    it('keeps the private page out of search indexes', async () => {
        renderSettings();
        await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow'));
    });

    it('uses no italic or serif type', async () => {
        renderSettings();
        await screen.findByRole('progressbar');
        const main = screen.getByRole('main');

        expect(main.querySelector('em, i')).toBeNull();
        expect(main.innerHTML).not.toMatch(/font-serif|italic/);
    });
});

describe('Settings: identity', () => {
    it('shows each detail once, without repeating the name or email elsewhere', () => {
        renderSettings();
        expect(screen.getAllByText(testUser.email)).toHaveLength(1);
        expect(screen.getAllByText(testUser.firstName)).toHaveLength(1);
        expect(screen.queryByText(`${testUser.firstName} ${testUser.lastName}`)).not.toBeInTheDocument();
    });

    it('builds the monogram from the initials, uppercased', () => {
        renderSettings({ user: { ...testUser, firstName: 'tornike', lastName: 'sharikadze' } });
        expect(screen.getByText('TS')).toBeInTheDocument();
    });

    it('hides the decorative monogram from screen readers', () => {
        renderSettings();
        expect(screen.getByText('JD')).toHaveAttribute('aria-hidden', 'true');
    });
});

describe('Settings: profile', () => {
    it('lists every profile field with its value, in order', () => {
        renderSettings();
        const profile = region(SETTINGS_ROWS.profile.title);

        expect(profile.getAllByRole('term').map((t) => t.textContent)).toEqual(PROFILE_FIELDS.map((f) => f.label));
        for (const field of PROFILE_FIELDS) {
            expect(profile.getByText(field.label).nextElementSibling).toHaveTextContent(testUser[field.key]);
        }
    });

    it('updates when the cached user changes', async () => {
        const client = renderSettings();
        await waitFor(() => expect(client.isFetching()).toBe(0));
        const janet = { ...testUser, firstName: 'Janet' };
        routes['/api/auth/validate'] = [200, janet];
        client.setQueryData(ME_QUERY_KEY, janet);

        expect(await region(SETTINGS_ROWS.profile.title).findByText('Janet')).toBeInTheDocument();
    });
});

describe('Settings: points', () => {
    it('shows the points under their own heading', async () => {
        renderSettings();
        const panel = region(SETTINGS_ROWS.points.title);

        expect(await panel.findByRole('progressbar')).toHaveAttribute('aria-valuenow', '200');
    });

    it('keeps the rest of the page when the points cannot be loaded', async () => {
        routes[POINTS_ENDPOINT] = [500, {}];
        renderSettings();

        expect(await region(SETTINGS_ROWS.points.title).findByText(POINTS_COPY.error)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: SESSION_COPY.logout })).toBeEnabled();
    });
});

describe('Settings: verification', () => {
    it('shows a verified status', () => {
        renderSettings();
        const panel = region(SETTINGS_ROWS.verification.title);

        expect(panel.getByText(VERIFICATION_COPY.verified)).toBeInTheDocument();
        expect(panel.getByText(VERIFICATION_COPY.verifiedBody)).toBeInTheDocument();
        expect(panel.queryByText(VERIFICATION_COPY.pending)).not.toBeInTheDocument();
        expect(panel.queryByRole('button', { name: EMAIL_CODE_COPY.open })).not.toBeInTheDocument();
    });

    it('shows a pending status and what to do for an unverified user', () => {
        renderSettings({ user: { ...testUser, verified: false } });
        const panel = region(SETTINGS_ROWS.verification.title);

        expect(panel.getByText(VERIFICATION_COPY.pending)).toBeInTheDocument();
        expect(panel.getByText(VERIFICATION_COPY.pendingBody)).toBeInTheDocument();
        expect(panel.queryByText(VERIFICATION_COPY.verified)).not.toBeInTheDocument();
        // The window itself is covered in email-verification-window.test.tsx.
        expect(panel.getByRole('button', { name: EMAIL_CODE_COPY.open })).toBeInTheDocument();
    });

    it('does not animate the status dot', () => {
        renderSettings({ user: { ...testUser, verified: false } });
        expect(screen.getByRole('main').innerHTML).not.toMatch(/animate-(pulse|ping)/);
    });
});

describe('Settings: review and billing', () => {
    it('offers both under their own headings, without contacting Stripe', () => {
        renderSettings();

        expect(region(SETTINGS_ROWS.feedback.title).getByRole('button', { name: FEEDBACK_PANEL_COPY.open })).toBeInTheDocument();
        expect(region(SETTINGS_ROWS.stripe_portal.title).getByRole('button', { name: BILLING_COPY.open })).toBeInTheDocument();
        expect(callsTo(fetchMock, BILLING_PORTAL_ENDPOINT)).toHaveLength(0);
    });
});

describe('Settings: session', () => {
    it('shows this device as active', () => {
        renderSettings();
        const panel = region(SETTINGS_ROWS.session.title);

        expect(panel.getByText(SESSION_COPY.device, { exact: false })).toBeInTheDocument();
        expect(panel.getByText(SESSION_COPY.active)).toBeInTheDocument();
        expect(screen.getByRole('main').innerHTML).not.toMatch(/animate-(pulse|ping)/);
    });

    it('logs out: posts once, clears the cached user and goes to sign-in', async () => {
        const client = renderSettings();
        await userEvent.click(screen.getByRole('button', { name: SESSION_COPY.logout }));

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(callsTo(fetchMock, LOGOUT_ENDPOINT)).toEqual([['POST', undefined]]);
        expect(client.getQueryData(ME_QUERY_KEY)).toBeNull();
    });

    it('disables the button while logging out, so it cannot post twice', async () => {
        routes[LOGOUT_ENDPOINT] = 'never';
        renderSettings();
        await userEvent.click(screen.getByRole('button', { name: SESSION_COPY.logout }));

        const button = await screen.findByRole('button', { name: SESSION_COPY.loggingOut });
        expect(button).toBeDisabled();
        await userEvent.click(button);
        expect(callsTo(fetchMock, LOGOUT_ENDPOINT)).toHaveLength(1);
    });

    it('stays signed in and shows an alert when the server refuses', async () => {
        routes[LOGOUT_ENDPOINT] = [500, { message: 'Server error' }];
        const client = renderSettings();
        await userEvent.click(screen.getByRole('button', { name: SESSION_COPY.logout }));

        expect(await screen.findByRole('alert')).toHaveTextContent(SESSION_COPY.error);
        expect(screen.queryByText('Sign-in page')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: SESSION_COPY.logout })).toBeEnabled();
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(testUser);
    });

    it('shows no alert before anything has gone wrong', () => {
        renderSettings();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
