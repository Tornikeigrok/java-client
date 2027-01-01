// Settings as the app mounts it: behind RequireAuth, under the shared dashboard header layout. Only fetch is mocked.
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { RequireAuth } from '@/components/auth/require-auth';
import { DashboardHeader } from '@/components/dashboard/components/dashboard-header';
import { Settings } from '@/components/settings/settings';
import { LOGOUT_ENDPOINT } from '@/components/dashboard/constants/dashboard-header-constants';
import { POINTS_ENDPOINT, SESSION_COPY, SETTINGS_HEADING, SETTINGS_ROWS } from '@/components/settings/constants/settings-constants';
import { FEEDBACK_COPY, FEEDBACK_ENDPOINT, FEEDBACK_PANEL_COPY } from '@/components/settings/constants/feedback-constants';
import { renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

const renderApp = (validate: Reply) => {
    const fetchMock = stubFetch({
        '/api/auth/validate': validate,
        [FEEDBACK_ENDPOINT]: [201],
        [LOGOUT_ENDPOINT]: [200, {}],
        [POINTS_ENDPOINT]: [200, { points: 200, pointsPerVisit: 100, pointsPerWorkplaceVisit: 75, freeVisitAt: 500 }],
    });
    renderWithProviders(
        <Routes>
            <Route element={<RequireAuth />}>
                <Route element={<DashboardHeader />}>
                    <Route path='/dashboard' element={<p>Dashboard home</p>} />
                    <Route path='/dashboard/settings' element={<Settings />} />
                </Route>
            </Route>
            <Route path='/signin' element={<p>Sign-in page</p>} />
        </Routes>,
        { route: '/dashboard/settings' },
    );
    return fetchMock;
};

const pageHeading = `${SETTINGS_HEADING.title} ${SETTINGS_HEADING.accent}.`;

afterEach(() => vi.unstubAllGlobals());

describe('Settings page in the app', () => {
    it('renders the header and the settings page together for a signed-in user', async () => {
        renderApp([200, testUser]);

        expect(await screen.findByRole('heading', { level: 1, name: pageHeading })).toBeInTheDocument();
        expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    it('marks Settings as the current page in the header nav', async () => {
        renderApp([200, testUser]);
        await screen.findByRole('heading', { level: 1, name: pageHeading });

        const nav = within(screen.getByRole('navigation', { name: 'Dashboard' }));
        expect(nav.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
    });

    it('sends a signed-out visitor to sign-in without showing settings', async () => {
        renderApp([401, { message: 'Unauthorized' }]);

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: pageHeading })).not.toBeInTheDocument();
    });

    it('logging out from settings removes the header too', async () => {
        renderApp([200, testUser]);
        await userEvent.click(await screen.findByRole('button', { name: SESSION_COPY.logout }));

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    });

    it('takes a review from settings, once', async () => {
        const fetchMock = renderApp([200, { ...testUser, feedbackGiven: false }]);
        await userEvent.click(await screen.findByRole('button', { name: FEEDBACK_PANEL_COPY.open }));
        expect(screen.getByText(SETTINGS_ROWS.feedback.title)).toBeInTheDocument();

        const modal = within(screen.getByRole('dialog'));
        await userEvent.click(modal.getByRole('radio', { name: '5 stars' }));
        await userEvent.type(modal.getByRole('textbox'), 'Loved it');
        await userEvent.click(modal.getByRole('button', { name: FEEDBACK_COPY.submit }));

        await waitFor(() => expect(screen.queryByText(SETTINGS_ROWS.feedback.title)).not.toBeInTheDocument());
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: FEEDBACK_PANEL_COPY.open })).not.toBeInTheDocument();
        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toEqual([['POST', { feedback: 'Loved it', stars: 5 }]]);
    });

    it('keeps the header nav in the layout when moving to the dashboard home', async () => {
        renderApp([200, testUser]);
        await screen.findByRole('heading', { level: 1, name: pageHeading });

        await userEvent.click(screen.getByRole('link', { name: 'Overview' }));

        expect(await screen.findByText('Dashboard home')).toBeInTheDocument();
        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: pageHeading })).not.toBeInTheDocument();
    });
});
