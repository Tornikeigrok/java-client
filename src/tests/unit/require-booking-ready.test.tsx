import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { RequireBookingReady } from '@/components/dashboard/components/require-booking-ready';
import { BOOK_VISIT_ROUTE, CALENDAR_ID, DASHBOARD_HOME_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { noAddress, testAddress } from '../utils/address';
import { stubFetch } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

function Dashboard() {
    return <p>Dashboard{useLocation().hash}</p>;
}

const visit = (route: string, user: SignInResponse) => {
    stubFetch({ '/api/auth/validate': [200, user] });
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    renderWithProviders(
        <Routes>
            <Route path={DASHBOARD_HOME_ROUTE} element={<Dashboard />} />
            <Route element={<RequireBookingReady />}>
                <Route path={BOOK_VISIT_ROUTE} element={<p>Booking page</p>} />
                <Route path={PHOTOS_ROUTE} element={<p>Booking page</p>} />
            </Route>
        </Routes>,
        { route, client },
    );
};

afterEach(() => vi.unstubAllGlobals());

describe.each([BOOK_VISIT_ROUTE, PHOTOS_ROUTE])('RequireBookingReady on %s', (route) => {
    it('lets a customer who is ready through', () => {
        visit(`${route}?slot=5`, { ...testUser, ...testAddress });
        expect(screen.getByText('Booking page')).toBeInTheDocument();
    });

    it.each([
        ['their address', { ...testUser, ...noAddress }],
        ['their email', { ...testUser, ...testAddress, verified: false }],
        ['both', { ...testUser, ...noAddress, verified: false }],
    ])('sends a customer who still owes %s back to the calendar', (_, user) => {
        visit(`${route}?slot=5`, user);
        expect(screen.getByText(`Dashboard#${CALENDAR_ID}`)).toBeInTheDocument();
        expect(screen.queryByText('Booking page')).not.toBeInTheDocument();
    });
});
