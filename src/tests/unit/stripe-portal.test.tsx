import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StripePortal } from '@/components/settings/components/stripe-portal';
import { BILLING_COPY as COPY, BILLING_PORTAL_ENDPOINT } from '@/components/settings/constants/settings-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const PORTAL = 'https://billing.stripe.test/session';

const renderPortal = (reply?: Reply) => {
    const routes: Record<string, Reply> = reply ? { [BILLING_PORTAL_ENDPOINT]: reply } : {};
    const fetchMock = stubFetch(routes);
    const assign = vi.fn();
    vi.stubGlobal('location', Object.assign(new URL('http://localhost:3000/dashboard/settings'), { assign }));
    renderWithProviders(<StripePortal />);
    return { routes, assign, requests: () => callsTo(fetchMock, BILLING_PORTAL_ENDPOINT) };
};

const openButton = () => screen.queryByRole('button', { name: COPY.open });
const open = () => userEvent.click(openButton()!);

afterEach(() => vi.unstubAllGlobals());

describe('StripePortal', () => {
    it('asks Stripe for nothing until the customer clicks', () => {
        const { requests, assign } = renderPortal([200, { url: PORTAL }]);

        expect(openButton()).toBeEnabled();
        expect(screen.getByText(COPY.body)).toBeInTheDocument();
        expect(requests()).toHaveLength(0);
        expect(assign).not.toHaveBeenCalled();
    });

    it('takes the customer to the page Stripe made for them', async () => {
        const { requests, assign } = renderPortal([200, { url: PORTAL }]);
        await open();

        await waitFor(() => expect(assign).toHaveBeenCalledExactlyOnceWith(PORTAL));
        expect(requests()).toEqual([['POST', undefined]]);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('asks once, however often the button is clicked', async () => {
        const { requests } = renderPortal('never');
        await open();

        const opening = await screen.findByRole('button', { name: COPY.opening });
        expect(opening).toBeDisabled();
        expect(opening).toHaveAttribute('aria-busy', 'true');
        await userEvent.click(opening);

        expect(requests()).toHaveLength(1);
    });

    it('takes the button away when there are no payments, so it cannot keep asking', async () => {
        const { requests, assign } = renderPortal([404, {}]);
        await open();

        expect(await screen.findByText(COPY.empty)).toHaveAttribute('role', 'status');
        expect(screen.getByText(COPY.emptyBody)).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(requests()).toHaveLength(1);
        expect(assign).not.toHaveBeenCalled();
    });

    it('says how long to wait after too many tries', async () => {
        renderPortal([429, {}]);
        await open();

        expect(await screen.findByRole('alert')).toHaveTextContent(COPY.tooMany);
        expect(openButton()).toBeEnabled();
    });

    it.each<[string, Reply | undefined]>([
        ['the server fails', [500, {}]],
        ['the network is down', undefined],
    ])('can be tried again when %s', async (_, reply) => {
        const { routes, assign } = renderPortal(reply);
        await open();

        expect(await screen.findByRole('alert')).toHaveTextContent(COPY.error);
        expect(assign).not.toHaveBeenCalled();

        routes[BILLING_PORTAL_ENDPOINT] = [200, { url: PORTAL }];
        await open();

        await waitFor(() => expect(assign).toHaveBeenCalledExactlyOnceWith(PORTAL));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
