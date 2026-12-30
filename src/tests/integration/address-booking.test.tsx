import { Suspense } from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { ADDRESS_COPY as MESSAGE } from '@/components/dashboard/constants/dashboard-address-constants';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { ROOM_SELECTION_COPY } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { ADDRESS_MODAL_COPY as COPY, ADDRESS_SAVED_TOAST, SAVE_ADDRESS_ENDPOINT } from '@/components/settings/constants/address-constants';
import { POINTS_ENDPOINT } from '@/components/settings/constants/settings-constants';
import { noAddress, testAddress } from '../utils/address';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const LAZY = { timeout: 5000 };
const { street, unit, city, state, zip } = COPY.fields;

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const loadApp = (user: SignInResponse, route = '/dashboard') => {
    routes['/api/auth/validate'] = [200, user];
    renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
};

const message = () => screen.queryByRole('region', { name: `${MESSAGE.title} ${MESSAGE.accent}` });

const saveAddress = async () => {
    await screen.findByRole('dialog', { name: COPY.title }, LAZY);
    await userEvent.type(screen.getByLabelText(street.label), testAddress.street);
    await userEvent.type(screen.getByLabelText(unit.label), testAddress.unit);
    await userEvent.type(screen.getByLabelText(city.label), testAddress.city);
    await userEvent.selectOptions(screen.getByLabelText(state.label), testAddress.state);
    await userEvent.type(screen.getByLabelText(zip.label), testAddress.zip);
    routes['/api/auth/validate'] = [200, { ...testUser, ...testAddress }];
    await userEvent.click(screen.getByRole('button', { name: COPY.save }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
};

beforeEach(() => {
    routes = {
        [AVAILABILITY_ENDPOINT]: [200, [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }] }]],
        '/api/bookings': [200, []],
        [POINTS_ENDPOINT]: [200, { points: 0, pointsPerVisit: 100, pointsPerWorkplaceVisit: 75, freeVisitAt: 500 }],
        [SAVE_ADDRESS_ENDPOINT]: [200],
    };
    fetchMock = stubFetch(routes);
    vi.stubGlobal('scrollTo', vi.fn());
    Element.prototype.scrollIntoView = vi.fn();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

describe('Adding an address to book a visit', () => {
    it('goes from the blocked button to the rooms page', async () => {
        loadApp({ ...testUser, ...noAddress });
        await userEvent.click(await screen.findByRole('button', { name: '11:00 am' }, LAZY));
        expect(message()).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: `${CALENDAR_COPY.book} 11:00 am` })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole('link', { name: CALENDAR_COPY.address }));
        await saveAddress();
        expect(await screen.findByText(ADDRESS_SAVED_TOAST.title)).toBeInTheDocument();
        expect(callsTo(fetchMock, SAVE_ADDRESS_ENDPOINT)).toEqual([['PUT', testAddress]]);

        await userEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Overview' }));
        await userEvent.click(await screen.findByRole('button', { name: '11:00 am' }, LAZY));
        expect(message()).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole('link', { name: `${CALENDAR_COPY.book} 11:00 am` }));

        expect(await screen.findByRole('heading', { level: 1, name: `${ROOM_SELECTION_COPY.title} ${ROOM_SELECTION_COPY.accent}` }, LAZY)).toBeInTheDocument();
    }, 30_000);

    it.each([BOOK_VISIT_ROUTE, PHOTOS_ROUTE])('sends a customer who opens %s directly back to the calendar', async (route) => {
        loadApp({ ...testUser, ...noAddress }, `${route}?slot=5`);

        expect(await screen.findByRole('link', { name: CALENDAR_COPY.address }, LAZY)).toBeInTheDocument();
        expect(message()).toBeInTheDocument();
    }, 15_000);

    it('asks for the email alone first when both are missing', async () => {
        loadApp({ ...testUser, ...noAddress, verified: false });

        expect(await screen.findByRole('link', { name: CALENDAR_COPY.verify }, LAZY)).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: CALENDAR_COPY.address })).not.toBeInTheDocument();
        expect(message()).not.toBeInTheDocument();
    }, 15_000);
});
