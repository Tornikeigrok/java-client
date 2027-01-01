import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation, useNavigate } from 'react-router';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { DashboardRoomSelection } from '@/components/dashboard/components/dashboard-room-selection';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, DASHBOARD_CONTACT_ROUTE, PHOTOS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import {
    BUSINESS_NAME_MAX_LENGTH,
    MAX_SPACE_COUNT,
    NOTES_MAX_LENGTH,
    OTHER_ROOM,
    PLACE_LEGEND,
    ROOMS,
    ROOM_ERRORS,
    ROOM_SELECTION_COPY,
    SPACE_COUNT_COPY,
    VISIT_ADDRESS_MAX_LENGTH,
    WORKPLACE_COPY as COPY,
    WORKPLACE_ERRORS,
    WORKPLACE_SPACES,
} from '@/components/dashboard/constants/dashboard-room-selection-constants';
import { PO_BOX_ERROR } from '@/lib/utils/input-validation';
import { testAddress } from '../utils/address';
import { stubFetch } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const DAYS = [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }] }];
const ADDRESS = '40 Oak Ave, Suite 4, New York, NY 10001';
const DRAFT = {
    rooms: ['Reception', 'Private offices'],
    otherRoom: '',
    customerNote: 'Ask for Sam',
    businessName: 'Maple Dental',
    visitAddress: ADDRESS,
    counts: { Reception: 1, 'Private offices': 6 },
};

function LocationProbe() {
    const { pathname, search, state } = useLocation();
    const navigate = useNavigate();
    return (
        <>
            <p data-testid='location'>{JSON.stringify({ to: pathname + search, state })}</p>
            <button type='button' onClick={() => navigate(-1)}>browser back</button>
        </>
    );
}
const currentLocation = () => JSON.parse(screen.getByTestId('location').textContent!);

const renderPage = (state: unknown = null, user: SignInResponse = testUser) => {
    stubFetch({ [AVAILABILITY_ENDPOINT]: [200, DAYS], '/api/auth/validate': [200, user] });
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(<><DashboardRoomSelection /><LocationProbe /></>, { route: { pathname: BOOK_VISIT_ROUTE, search: '?slot=5', state }, client });
};

const place = (name: 'Home' | 'Workplace') => screen.getByRole('radio', { name: new RegExp(`^${name}`) });
const space = (name: string) => screen.getByRole('checkbox', { name: new RegExp(`^${name}`) });
const spaceNames = () => screen.getAllByRole<HTMLInputElement>('checkbox').map(({ value }) => value);
const counter = (name: string) => within(screen.getByRole('group', { name: SPACE_COUNT_COPY.group(name) }));
const more = (name: string) => screen.getByRole('button', { name: SPACE_COUNT_COPY.more(name) });
const fewer = (name: string) => screen.getByRole('button', { name: SPACE_COUNT_COPY.fewer(name) });
const businessName = () => screen.getByLabelText(COPY.details.businessName.label);
const visitAddress = () => screen.getByLabelText(COPY.details.visitAddress.label);
const note = () => screen.getByLabelText(ROOM_SELECTION_COPY.notes.title);
const submit = () => userEvent.click(screen.getByRole('button', { name: ROOM_SELECTION_COPY.next }));
const renderWorkplace = async (user?: SignInResponse) => {
    renderPage(null, user);
    await userEvent.click(place('Workplace'));
};

afterEach(() => vi.unstubAllGlobals());

describe('Workplace booking: the switch', () => {
    it('starts on Home, with nothing about workplaces', () => {
        renderPage();

        expect(within(screen.getByRole('group', { name: PLACE_LEGEND })).getAllByRole('radio')).toHaveLength(2);
        expect(place('Home')).toBeChecked();
        expect(spaceNames()).toEqual(ROOMS.map(({ name }) => name));
        expect(screen.queryByLabelText(COPY.details.businessName.label)).not.toBeInTheDocument();
        expect(screen.queryByText(COPY.larger.title)).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: SPACE_COUNT_COPY.more('Kitchen') })).not.toBeInTheDocument();
    });

    it('swaps in the workplace spaces, details and larger project link', async () => {
        await renderWorkplace();

        expect(spaceNames()).toEqual(WORKPLACE_SPACES.map(({ name }) => name));
        expect(businessName()).toBeInTheDocument();
        expect(visitAddress()).toBeInTheDocument();
        expect(screen.getByText(COPY.clinical)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: COPY.larger.link })).toHaveAttribute('href', DASHBOARD_CONTACT_ROUTE);
    });

    it('keeps what was picked on each side when switching back and forth', async () => {
        renderPage();
        await userEvent.click(space('Kitchen'));
        await userEvent.click(place('Workplace'));
        await userEvent.click(space('Private offices'));
        await userEvent.click(more('Private offices'));
        await userEvent.type(businessName(), 'Maple Dental');

        await userEvent.click(place('Home'));
        expect(space('Kitchen')).toBeChecked();

        await userEvent.click(place('Workplace'));
        expect(space('Private offices')).toBeChecked();
        expect(counter('Private offices').getByRole('status')).toHaveTextContent('2');
        expect(businessName()).toHaveValue('Maple Dental');
    });

    it('keeps the note, which belongs to neither side', async () => {
        renderPage();
        await userEvent.type(note(), 'Ring twice');
        await userEvent.click(place('Workplace'));
        expect(note()).toHaveValue('Ring twice');
    });

    it('drops the errors of the side that was left', async () => {
        renderPage();
        await submit();
        expect(screen.getByText(ROOM_ERRORS.none)).toBeInTheDocument();

        await userEvent.click(place('Workplace'));
        expect(screen.queryByText(ROOM_ERRORS.none)).not.toBeInTheDocument();
        expect(businessName()).toBeValid();
    });
});

describe('Workplace booking: how many', () => {
    it('has a counter for every named space, and none for the other space', async () => {
        await renderWorkplace();

        WORKPLACE_SPACES.filter(({ name }) => name !== OTHER_ROOM).forEach(({ name }) =>
            expect(counter(name).getByRole('status')).toHaveTextContent('1'));
        expect(screen.queryByRole('group', { name: SPACE_COUNT_COPY.group(OTHER_ROOM) })).not.toBeInTheDocument();
    });

    it('counts one space without changing the others or the pick', async () => {
        await renderWorkplace();
        await userEvent.click(space('Private offices'));
        await userEvent.click(more('Private offices'));
        await userEvent.click(more('Private offices'));
        await userEvent.click(fewer('Private offices'));

        expect(counter('Private offices').getByRole('status')).toHaveTextContent('2');
        expect(counter('Supply rooms').getByRole('status')).toHaveTextContent('1');
        expect(space('Private offices')).toBeChecked();
    });

    it.each([
        ['one', 1, fewer],
        ['the maximum', MAX_SPACE_COUNT, more],
    ])('stops at %s', async (_, limit, button) => {
        renderPage({ ...DRAFT, counts: { 'Private offices': limit } });
        expect(button('Private offices')).toHaveAttribute('aria-disabled', 'true');

        await userEvent.click(button('Private offices'));
        expect(counter('Private offices').getByRole('status')).toHaveTextContent(String(limit));
    });
});

describe('Workplace booking: details', () => {
    const user = { ...testUser, ...testAddress };
    const useSaved = () => screen.getByRole('button', { name: COPY.details.useSaved });

    it('caps each field, and gives the note as much room as at home', async () => {
        renderPage();
        expect(note()).toHaveAttribute('maxlength', String(NOTES_MAX_LENGTH));

        await userEvent.click(place('Workplace'));
        expect(businessName()).toHaveAttribute('maxlength', String(BUSINESS_NAME_MAX_LENGTH));
        expect(visitAddress()).toHaveAttribute('maxlength', String(VISIT_ADDRESS_MAX_LENGTH));
        expect(note()).toHaveAttribute('maxlength', String(NOTES_MAX_LENGTH));
    });

    it('fills in the saved address, which is accepted as it is', async () => {
        await renderWorkplace(user);
        await userEvent.click(space('Reception'));
        await userEvent.type(businessName(), 'Maple Dental');
        await submit();
        expect(visitAddress()).toHaveAccessibleDescription(WORKPLACE_ERRORS.visitAddress);

        await userEvent.click(useSaved());
        expect(visitAddress()).toHaveValue('12 Main St, Apt 4B, New York, NY 10001');
        expect(visitAddress()).toHaveFocus();
        expect(visitAddress()).toBeValid();

        await submit();
        expect(currentLocation().to).toBe(`${PHOTOS_ROUTE}?slot=5`);
    });

    it('explains a saved address that is longer than a visit address can be', async () => {
        await renderWorkplace({ ...user, street: `12 ${'a'.repeat(97)}`, city: 'b'.repeat(100) });
        await userEvent.click(space('Reception'));
        await userEvent.type(businessName(), 'Maple Dental');
        await userEvent.click(useSaved());
        await submit();

        expect(currentLocation().to).toBe(`${BOOK_VISIT_ROUTE}?slot=5`);
        expect(visitAddress()).toHaveAccessibleDescription(WORKPLACE_ERRORS.visitAddressLength);
    });

    it('stops a PO box before the photos, and moves on once it is a street address', async () => {
        renderPage({ ...DRAFT, visitAddress: 'PO Box 12, New York, NY 10001' });
        await submit();

        expect(currentLocation().to).toBe(`${BOOK_VISIT_ROUTE}?slot=5`);
        expect(visitAddress()).toHaveFocus();
        expect(visitAddress()).toHaveAccessibleDescription(PO_BOX_ERROR);

        await userEvent.clear(visitAddress());
        await userEvent.type(visitAddress(), ADDRESS);
        await submit();
        expect(currentLocation().to).toBe(`${PHOTOS_ROUTE}?slot=5`);
    });

    it('does not offer a saved address when there is none', async () => {
        await renderWorkplace();
        expect(screen.queryByRole('button', { name: COPY.details.useSaved })).not.toBeInTheDocument();
    });
});

describe('Workplace booking: on to photos', () => {
    it('hands over the spaces, how many, the details and the note', async () => {
        await renderWorkplace();
        await userEvent.click(space('Reception'));
        await userEvent.click(space('Private offices'));
        await userEvent.click(more('Private offices'));
        await userEvent.type(businessName(), 'Maple Dental');
        await userEvent.type(visitAddress(), ADDRESS);
        await userEvent.type(note(), 'Ask for Sam');
        await submit();

        expect(currentLocation()).toEqual({
            to: `${PHOTOS_ROUTE}?slot=5`,
            state: { ...DRAFT, counts: { Reception: 1, 'Private offices': 2 } },
        });
    });

    it('brings back a workplace draft on the workplace side', () => {
        renderPage(DRAFT);

        expect(place('Workplace')).toBeChecked();
        expect(space('Reception')).toBeChecked();
        expect(space('Private offices')).toBeChecked();
        expect(space('Supply rooms')).not.toBeChecked();
        expect(counter('Private offices').getByRole('status')).toHaveTextContent('6');
        expect(businessName()).toHaveValue('Maple Dental');
        expect(visitAddress()).toHaveValue(ADDRESS);
        expect(note()).toHaveValue('Ask for Sam');
    });

    it('stays put when nothing is filled in, says what is missing, and goes to the first of them', async () => {
        await renderWorkplace();
        await submit();

        expect(currentLocation().to).toBe(`${BOOK_VISIT_ROUTE}?slot=5`);
        expect(screen.getByText(ROOM_ERRORS.none)).toBeInTheDocument();
        expect(businessName()).toHaveAccessibleDescription(WORKPLACE_ERRORS.businessName);
        expect(visitAddress()).toHaveAccessibleDescription(WORKPLACE_ERRORS.visitAddress);
        expect(space(WORKPLACE_SPACES[0].name)).toHaveFocus();
    });

    it('clears each error as it is fixed, and leaves the rest', async () => {
        await renderWorkplace();
        await submit();
        await userEvent.type(businessName(), 'M');

        expect(businessName()).toBeValid();
        expect(visitAddress()).toBeInvalid();
        expect(screen.getByText(ROOM_ERRORS.none)).toBeInTheDocument();
    });
});

describe('Workplace booking: regressions', () => {
    it('sends nothing about the workplace after switching back to Home', async () => {
        renderPage(DRAFT);
        await userEvent.click(place('Home'));
        await userEvent.click(space('Kitchen'));
        await submit();

        expect(currentLocation()).toEqual({
            to: `${PHOTOS_ROUTE}?slot=5`,
            state: { rooms: ['Kitchen'], otherRoom: '', customerNote: 'Ask for Sam' },
        });
    });

    it('keeps the draft when leaving for the contact page and coming back', async () => {
        renderPage(DRAFT);
        await userEvent.click(more('Private offices'));
        await userEvent.click(screen.getByRole('link', { name: COPY.larger.link }));
        expect(currentLocation().to).toBe(DASHBOARD_CONTACT_ROUTE);

        await userEvent.click(screen.getByRole('button', { name: 'browser back' }));
        await waitFor(() => expect(currentLocation()).toEqual({
            to: `${BOOK_VISIT_ROUTE}?slot=5`,
            state: { ...DRAFT, counts: { Reception: 1, 'Private offices': 7 } },
        }));
    });

    it('takes a home note of full length along to a workplace', async () => {
        renderPage({ ...DRAFT, customerNote: 'x'.repeat(NOTES_MAX_LENGTH) });
        await submit();

        expect(currentLocation().to).toBe(`${PHOTOS_ROUTE}?slot=5`);
        expect(currentLocation().state.customerNote).toHaveLength(NOTES_MAX_LENGTH);
    });

    it('keeps the counter buttons from submitting the form', async () => {
        await renderWorkplace();
        await userEvent.click(more('Reception'));
        expect(screen.queryByText(ROOM_ERRORS.none)).not.toBeInTheDocument();
    });
});

describe('Workplace list data', () => {
    const names = WORKPLACE_SPACES.map(({ name }) => name);

    it('has unique names, and ends with the catch-all', () => {
        expect(new Set(names).size).toBe(names.length);
        expect(names.indexOf(OTHER_ROOM)).toBe(names.length - 1);
    });

    it('shares no name with the home list, so each one finds its own description', () => {
        const home = ROOMS.map(({ name }) => name);
        expect(names.filter((name) => home.includes(name))).toEqual([OTHER_ROOM]);
    });

    it('offers no clinical spaces', () => {
        expect(JSON.stringify(WORKPLACE_SPACES)).not.toMatch(/exam|treatment|patient|medic/i);
    });
});
