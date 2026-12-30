// From the calendar to a sent request, through the app's real routes, auth guard and shared header. Only fetch and the clock are mocked.
import { Suspense } from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router';
import App from '@/App';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { NO_ROOMS, PHOTOS_COPY } from '@/components/dashboard/constants/dashboard-photos-constants';
import { BOOKING_STEPS, OTHER_ROOM, ROOM_SELECTION_COPY, SPACE_COUNT_COPY, VISIT_COPY, WORKPLACE_COPY } from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { photoFile, stubPhotoApis } from '../utils/photos';
import { testUser } from '../utils/user';

const DAYS = [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '13:00' }] }];
const roomsHeading = { level: 1, name: `${ROOM_SELECTION_COPY.title} ${ROOM_SELECTION_COPY.accent}` };
const photosHeading = { level: 1, name: `${PHOTOS_COPY.title} ${PHOTOS_COPY.accent}` };
const SCHEDULE = '/api/bookings/schedule';
// Pages are lazy: the first one to load also waits for its files.
const LAZY = { timeout: 5000 };

const renderApp = (route: string, validate: Reply = [200, testUser]) => {
    const fetchMock = stubFetch({
        '/api/auth/validate': validate,
        [AVAILABILITY_ENDPOINT]: [200, DAYS],
        '/api/bookings': [200, []],
        [SCHEDULE]: [201],
    });
    renderWithProviders(<Suspense fallback={null}><App /><BrowserBack /></Suspense>, { route });
    return fetchMock;
};

// Stands in for the browser's own back button.
function BrowserBack() {
    const navigate = useNavigate();
    return <button type='button' onClick={() => navigate(-1)}>browser back</button>;
}

const roomBox = (name: string) => screen.getByRole('checkbox', { name: new RegExp(`^${name}`) });
const noteField = () => screen.getByLabelText(ROOM_SELECTION_COPY.notes.title);

// Picks the kitchen and an attic, leaves a note, and goes on to photos.
const chooseRooms = async () => {
    await userEvent.click(roomBox('Kitchen'));
    await userEvent.click(roomBox(OTHER_ROOM));
    await userEvent.type(screen.getByLabelText(ROOM_SELECTION_COPY.other.label), 'Attic');
    await userEvent.type(noteField(), 'Ring twice');
    await userEvent.click(screen.getByRole('button', { name: ROOM_SELECTION_COPY.next }));
    await screen.findByRole('heading', photosHeading, LAZY);
};

const book = async (time: string) => {
    await userEvent.click(await screen.findByRole('button', { name: time }, LAZY));
    await userEvent.click(screen.getByRole('link', { name: `${CALENDAR_COPY.book} ${time}` }));
    await screen.findByRole('heading', roomsHeading, LAZY);
};

beforeEach(() => {
    // Only the clock is faked: React Query and user-event still need real timers.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
    stubPhotoApis();
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('Booking a visit: calendar to rooms', () => {
    it('confirms the time picked on the calendar, under the shared header', async () => {
        renderApp('/dashboard');
        await book('1:00 pm');

        expect(screen.getByRole('status')).toHaveTextContent(/Monday,\s*December 28\s*1:00 pm/);
        expect(screen.getByRole('banner')).toBeInTheDocument();
    }, 15_000);

    it('goes back to change the time, and confirms the new one', async () => {
        renderApp('/dashboard');
        await book('1:00 pm');
        await userEvent.click(screen.getByRole('link', { name: VISIT_COPY.change }));
        await book('11:00 am');

        expect(screen.getByRole('status')).toHaveTextContent('11:00 am');
        expect(screen.queryByText('1:00 pm')).not.toBeInTheDocument();
    }, 15_000);

    it('finds the time again when the page is opened or refreshed directly', async () => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`);

        expect(await screen.findByText('11:00 am', {}, LAZY)).toBeInTheDocument();
        expect(screen.getByRole('heading', roomsHeading)).toBeInTheDocument();
    }, 15_000);

    it('sends a signed-out visitor to sign in, without showing the rooms', async () => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`, [401, { message: 'Unauthorized' }]);

        expect(await screen.findAllByLabelText('Email', {}, LAZY)).not.toHaveLength(0);
        expect(screen.queryByRole('heading', roomsHeading)).not.toBeInTheDocument();
    }, 15_000);
});

describe('Booking a visit: rooms to photos to sent', () => {
    it('sends everything picked along the way, and ends on the dashboard', async () => {
        const fetchMock = renderApp('/dashboard');
        await book('1:00 pm');
        await chooseRooms();
        expect(await screen.findByText('1:00 pm')).toBeInTheDocument();

        for (const room of ['Kitchen', 'Attic']) {
            await userEvent.upload(screen.getByLabelText(PHOTOS_COPY.inputLabel(room)), photoFile(`${room}.jpg`));
            await screen.findByRole('img', { name: `${room}.jpg` });
        }
        await userEvent.click(screen.getByRole('button', { name: PHOTOS_COPY.next }));

        // The calendar is back.
        expect(await screen.findByRole('button', { name: '1:00 pm' }, LAZY)).toBeInTheDocument();
        const calls = callsTo(fetchMock, SCHEDULE) as [string, FormData][];
        expect(calls).toHaveLength(1);
        expect([...calls[0][1]].map(([key, value]) => [key, value instanceof File ? value.name : value])).toEqual([
            ['date', '2026-12-28'],
            ['time', '13:00'],
            ['rooms[0].name', 'Kitchen'],
            ['rooms[0].images', 'Kitchen.jpg'],
            ['rooms[1].name', 'Attic'],
            ['rooms[1].images', 'Attic.jpg'],
            ['customerNote', 'Ring twice'],
            ['place', 'HOME'],
        ]);
    }, 20_000);

    it.each([
        ['Change rooms', () => screen.getByRole('link', { name: BOOKING_STEPS.rooms.change })],
        ['the browser’s back button', () => screen.getByRole('button', { name: 'browser back' })],
    ])('keeps the picks, the note and the time when going back with %s', async (_, control) => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`);
        await screen.findByRole('heading', roomsHeading, LAZY);
        await chooseRooms();
        await userEvent.click(control());
        await screen.findByRole('heading', roomsHeading, LAZY);

        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('11:00 am'));
        expect(roomBox('Kitchen')).toBeChecked();
        expect(roomBox(OTHER_ROOM)).toBeChecked();
        expect(roomBox('Pantry')).not.toBeChecked();
        expect(screen.getByLabelText(ROOM_SELECTION_COPY.other.label)).toHaveValue('Attic');
        expect(noteField()).toHaveValue('Ring twice');
    }, 20_000);

    it('asks for rooms first when the photos page is opened directly', async () => {
        renderApp(`${PHOTOS_ROUTE}?slot=5`);
        expect(await screen.findByRole('heading', { name: NO_ROOMS.title }, LAZY)).toBeInTheDocument();
    }, 15_000);

    it('sends a signed-out visitor to sign in, without showing the photos page', async () => {
        renderApp(`${PHOTOS_ROUTE}?slot=5`, [401, { message: 'Unauthorized' }]);

        expect(await screen.findAllByLabelText('Email', {}, LAZY)).not.toHaveLength(0);
        expect(screen.queryByRole('heading', photosHeading)).not.toBeInTheDocument();
    }, 15_000);
});

describe('Booking a visit: a workplace', () => {
    const more = () => screen.getByRole('button', { name: SPACE_COUNT_COPY.more('Private offices') });
    const { businessName, visitAddress } = WORKPLACE_COPY.details;

    const chooseWorkplace = async () => {
        await userEvent.click(screen.getByRole('radio', { name: /^Workplace/ }));
        await userEvent.click(roomBox('Private offices'));
        await userEvent.click(more());
        await userEvent.type(screen.getByLabelText(businessName.label), 'Maple Dental');
        await userEvent.type(screen.getByLabelText(visitAddress.label), '40 Oak Ave, New York, NY 10001');
        await userEvent.click(screen.getByRole('button', { name: ROOM_SELECTION_COPY.next }));
        await screen.findByRole('heading', photosHeading, LAZY);
    };

    it('sends the spaces, how many, the business and its address', async () => {
        const fetchMock = renderApp('/dashboard');
        await book('1:00 pm');
        await chooseWorkplace();
        await userEvent.upload(screen.getByLabelText(PHOTOS_COPY.inputLabel('Private offices')), photoFile('office.jpg'));
        await screen.findByRole('img', { name: 'office.jpg' });
        await userEvent.click(screen.getByRole('button', { name: PHOTOS_COPY.next }));

        expect(await screen.findByRole('button', { name: '1:00 pm' }, LAZY)).toBeInTheDocument();
        const calls = callsTo(fetchMock, SCHEDULE) as [string, FormData][];
        expect(calls).toHaveLength(1);
        const form = calls[0][1];
        expect(form.get('time')).toBe('13:00');
        expect(form.get('rooms[0].name')).toBe('Private offices × 2');
        expect(form.get('place')).toBe('WORKPLACE');
        expect(form.get('businessName')).toBe('Maple Dental');
        expect(form.get('visitAddress')).toBe('40 Oak Ave, New York, NY 10001');
        expect(form.get('customerNote')).toBe('');
    }, 20_000);

    it('is still a workplace, with everything filled in, when going back to change rooms', async () => {
        renderApp(`${BOOK_VISIT_ROUTE}?slot=5`);
        await screen.findByRole('heading', roomsHeading, LAZY);
        await chooseWorkplace();
        await userEvent.click(screen.getByRole('link', { name: BOOKING_STEPS.rooms.change }));
        await screen.findByRole('heading', roomsHeading, LAZY);

        expect(screen.getByRole('radio', { name: /^Workplace/ })).toBeChecked();
        expect(roomBox('Private offices')).toBeChecked();
        expect(screen.getByRole('group', { name: SPACE_COUNT_COPY.group('Private offices') })).toHaveTextContent('2');
        expect(screen.getByLabelText(businessName.label)).toHaveValue('Maple Dental');
        expect(screen.getByLabelText(visitAddress.label)).toHaveValue('40 Oak Ave, New York, NY 10001');
    }, 20_000);
});
