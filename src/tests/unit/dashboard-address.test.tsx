import { act, screen, waitFor } from '@testing-library/react';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { DashboardAddress } from '@/components/dashboard/components/dashboard-address';
import { ADD_ADDRESS_ROUTE, ADDRESS_COPY as COPY } from '@/components/dashboard/constants/dashboard-address-constants';
import { noAddress, testAddress } from '../utils/address';
import { stubFetch } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const renderMessage = (user: SignInResponse) => {
    stubFetch({ '/api/auth/validate': [200, user] });
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(<DashboardAddress />, { client });
};

const message = () => screen.queryByRole('region', { name: `${COPY.title} ${COPY.accent}` });

afterEach(() => vi.unstubAllGlobals());

describe('DashboardAddress', () => {
    it('asks a verified customer without an address to add one', () => {
        renderMessage({ ...testUser, ...noAddress });
        expect(message()).toHaveTextContent(COPY.body);
        expect(screen.getByRole('link', { name: COPY.action })).toHaveAttribute('href', ADD_ADDRESS_ROUTE);
    });

    it.each([
        ['has an address', { ...testUser, ...testAddress }],
        ['has an address without a unit', { ...testUser, ...testAddress, unit: null }],
        ['still has to verify their email', { ...testUser, ...noAddress, verified: false }],
        ['just signed in, before the server has said', testUser],
    ])('stays out of the way when the customer %s', (_, user) => {
        const { container } = renderMessage(user);
        expect(container).toBeEmptyDOMElement();
    });

    it('goes away as soon as an address is saved', async () => {
        const { client } = renderMessage({ ...testUser, ...noAddress });
        await waitFor(() => expect(client.isFetching()).toBe(0));
        act(() => void client.setQueryData(ME_QUERY_KEY, { ...testUser, ...testAddress }));

        await waitFor(() => expect(message()).not.toBeInTheDocument());
    });
});
