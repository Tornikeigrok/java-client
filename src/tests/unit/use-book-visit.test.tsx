import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { useBookVisit, useFetchAllBookings, type Booking } from '@/components/dashboard/hooks/use-book-visit';
import { REQUEST_SENT_TOAST } from '@/components/dashboard/constants/dashboard-photos-constants';
import { Toaster } from '@/ui/toaster';
import type { ApiError } from '@/lib/utils/api-request';
import { createWrapper } from '../utils/render';
import { callsTo, stubFetch } from '../utils/fetch';
import { photoFile } from '../utils/photos';

const SCHEDULE = '/api/bookings/schedule';
const BOOKINGS = '/api/bookings';

afterEach(() => vi.unstubAllGlobals());

type VisitBody = Parameters<ReturnType<typeof useBookVisit>['mutate']>[0];

const visit: VisitBody = {
    date: '2026-12-28',
    time: '11:00',
    rooms: [
        { name: 'Kitchen', images: [photoFile('k1.jpg'), photoFile('k2.jpg')] },
        { name: 'Attic', images: [photoFile('a1.jpg')] },
    ],
    customerNote: 'Ring twice',
    place: 'HOME',
};

const send = async (body = visit) => {
    const fetchMock = stubFetch({ [SCHEDULE]: [201] });
    const { result } = renderHook(() => useBookVisit(), { wrapper: createWrapper().wrapper });
    act(() => result.current.mutate(body));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    return callsTo(fetchMock, SCHEDULE) as [string, FormData][];
};

describe('useBookVisit', () => {
    // Spring fills ScheduleBookingDto by these exact names, and ignores any other without a word.
    // Regressions: "data" for "date", and photos under "roomImage[[object File]]", which arrived as null.
    it('names every field the way the API expects', async () => {
        const calls = await send();
        const fields = [...calls[0][1]].map(([key, value]) => [key, value instanceof File ? value.name : value]);

        expect(calls).toHaveLength(1);
        expect(calls[0][0]).toBe('POST');
        expect(fields).toEqual([
            ['date', '2026-12-28'],
            ['time', '11:00'],
            ['rooms[0].name', 'Kitchen'],
            ['rooms[0].images', 'k1.jpg'],
            ['rooms[0].images', 'k2.jpg'],
            ['rooms[1].name', 'Attic'],
            ['rooms[1].images', 'a1.jpg'],
            ['customerNote', 'Ring twice'],
            ['place', 'HOME'],
        ]);
    });

    it('sends a workplace in fields of its own, and the note as written', async () => {
        const [[, form]] = await send({ ...visit, place: 'WORKPLACE', businessName: 'Maple Dental', visitAddress: '40 Oak Ave, New York, NY 10001' });

        expect(form.get('place')).toBe('WORKPLACE');
        expect(form.get('businessName')).toBe('Maple Dental');
        expect(form.get('visitAddress')).toBe('40 Oak Ave, New York, NY 10001');
        expect(form.get('customerNote')).toBe('Ring twice');
    });

    it('says the request is in', async () => {
        render(<Toaster />);
        await send();

        expect(await screen.findByText(REQUEST_SENT_TOAST.title)).toBeInTheDocument();
        expect(screen.getByText(REQUEST_SENT_TOAST.description)).toBeInTheDocument();
    });

    // The photos can take a while, and nothing keeps the customer on the page until they're up.
    it('still says so if they leave the page while it sends', async () => {
        stubFetch({ [SCHEDULE]: [201] });
        render(<Toaster />);
        const { result, unmount } = renderHook(() => useBookVisit(), { wrapper: createWrapper().wrapper });
        act(() => result.current.mutate(visit));
        unmount();

        expect(await screen.findByText(REQUEST_SENT_TOAST.title)).toBeInTheDocument();
    });

    it('does not say so when it failed', async () => {
        stubFetch({ [SCHEDULE]: [500, {}] });
        render(<Toaster />);
        const { result } = renderHook(() => useBookVisit(), { wrapper: createWrapper().wrapper });
        act(() => result.current.mutate(visit));

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(screen.queryByText(REQUEST_SENT_TOAST.title)).not.toBeInTheDocument();
    });

    it('sends an empty note as empty text', async () => {
        const [[, form]] = await send({ ...visit, customerNote: '' });
        expect(form.get('customerNote')).toBe('');
    });

    it.each([
        [409, 'Time already taken'],
        [403, 'Account is not verified'],
    ])('exposes a %i, so the page can explain it', async (status, message) => {
        stubFetch({ [SCHEDULE]: [status, { message }] });
        const { result } = renderHook(() => useBookVisit(), { wrapper: createWrapper().wrapper });
        act(() => result.current.mutate(visit));

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error as ApiError).toMatchObject({ status, message });
    });
});

describe('useFetchAllBookings', () => {
    const booking: Booking = {
        id: 3,
        date: '2026-12-26',
        time: '09:00:00',
        status: 'REQUESTED',
        customerNote: null,
        rooms: [{ name: 'Kitchen', imageUrls: ['https://photos.test/1'] }],
    };

    it('gets the customer’s bookings', async () => {
        const fetchMock = stubFetch({ [BOOKINGS]: [200, [booking]] });
        const { result } = renderHook(() => useFetchAllBookings(), { wrapper: createWrapper().wrapper });

        await waitFor(() => expect(result.current.data).toEqual([booking]));
        expect(callsTo(fetchMock, BOOKINGS)).toEqual([['GET', undefined]]);
    });

    it('exposes a failed request', async () => {
        stubFetch({ [BOOKINGS]: [500, {}] });
        const { result } = renderHook(() => useFetchAllBookings(), { wrapper: createWrapper().wrapper });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.data).toBeUndefined();
    });
});

describe('useBookVisit: the list of visits', () => {
    it.each<[string, number, boolean]>([
        ['is out of date once a request is in', 201, true],
        ['stays as it is when the request failed', 500, false],
    ])('%s', async (_, status, invalidated) => {
        stubFetch({ [SCHEDULE]: [status, {}] });
        const { client, wrapper } = createWrapper();
        client.setQueryData([BOOKINGS], []);
        const { result } = renderHook(() => useBookVisit(), { wrapper });
        act(() => result.current.mutate(visit));

        await waitFor(() => expect(result.current.isPending || result.current.isIdle).toBe(false));
        expect(client.getQueryState([BOOKINGS])?.isInvalidated).toBe(invalidated);
    });
});
