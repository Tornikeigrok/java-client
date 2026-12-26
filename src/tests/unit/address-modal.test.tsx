import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ME_QUERY_KEY, useMe, type SignInResponse } from '@/components/auth/hooks/use-login';
import { ADD_ADDRESS_ROUTE } from '@/components/dashboard/constants/dashboard-address-constants';
import { AddressPanel } from '@/components/settings/components/address-panel';
import { ADDRESS_COPY, ADDRESS_MODAL_COPY as COPY, SAVE_ADDRESS_ENDPOINT, US_STATES } from '@/components/settings/constants/address-constants';
import { noAddress, testAddress } from '../utils/address';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const newUser: SignInResponse = { ...testUser, ...noAddress };
const savedUser: SignInResponse = { ...testUser, ...testAddress };
const { street, unit, city, state, zip } = COPY.fields;

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

function Panel() {
    const { data: user } = useMe();
    return user ? <AddressPanel user={user} /> : null;
}

const renderPanel = (user = newUser, route = '/dashboard/settings') => {
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(<Panel />, { route, client });
};

const field = ({ label }: { label: string }) => screen.getByLabelText<HTMLInputElement | HTMLSelectElement>(label);
const dialog = () => screen.queryByRole('dialog');
const save = () => userEvent.click(screen.getByRole('button', { name: COPY.save }));
const requests = () => callsTo(fetchMock, SAVE_ADDRESS_ENDPOINT);

const open = async (name = ADDRESS_COPY.add) => {
    await userEvent.click(screen.getByRole('button', { name }));
    return within(await screen.findByRole('dialog'));
};

const fill = async (address = testAddress) => {
    await userEvent.type(field(street), address.street);
    if (address.unit) await userEvent.type(field(unit), address.unit);
    await userEvent.type(field(city), address.city);
    await userEvent.selectOptions(field(state), address.state);
    await userEvent.type(field(zip), address.zip);
};

beforeEach(() => {
    routes = { [SAVE_ADDRESS_ENDPOINT]: [200] };
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('Address row', () => {
    it('offers to add an address when there is none', () => {
        renderPanel();
        expect(screen.getByText(ADDRESS_COPY.body)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: ADDRESS_COPY.add })).toBeInTheDocument();
        expect(dialog()).not.toBeInTheDocument();
    });

    it('shows the saved address and offers to edit it', () => {
        renderPanel(savedUser);
        expect(screen.getByText('12 Main St, Apt 4B')).toBeInTheDocument();
        expect(screen.getByText('New York, NY 10001')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: ADDRESS_COPY.edit })).toBeInTheDocument();
        expect(screen.queryByText(ADDRESS_COPY.body)).not.toBeInTheDocument();
    });
});

describe('Address window: opening', () => {
    it('is named and described, and starts on an empty street field', async () => {
        renderPanel();
        await open();

        expect(dialog()).toHaveAccessibleName(COPY.title);
        expect(dialog()).toHaveAccessibleDescription(COPY.body);
        expect(field(street)).toHaveFocus();
        for (const part of [street, unit, city, state, zip]) expect(field(part)).toHaveValue('');
    });

    it('opens by itself from the dashboard link', () => {
        renderPanel(newUser, ADD_ADDRESS_ROUTE);
        expect(dialog()).toBeInTheDocument();
    });

    it('stays closed on that link once there is an address', () => {
        renderPanel(savedUser, ADD_ADDRESS_ROUTE);
        expect(dialog()).not.toBeInTheDocument();
    });

    it.each(['?add=phone', '?add=', '?other=address'])('stays closed for %s', (search) => {
        renderPanel(newUser, `/dashboard/settings${search}`);
        expect(dialog()).not.toBeInTheDocument();
    });

    it('closes from its own button and hands focus back', async () => {
        renderPanel();
        const view = await open();
        await userEvent.click(view.getByRole('button', { name: 'Close' }));

        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        expect(screen.getByRole('button', { name: ADDRESS_COPY.add })).toHaveFocus();
        expect(requests()).toEqual([]);
    });

    it('offers every state after the placeholder', async () => {
        renderPanel();
        await open();
        const options = [...(field(state) as HTMLSelectElement).options];

        expect(options.map(({ value, text }) => [value, text])).toEqual([['', state.placeholder], ...US_STATES]);
    });

    it('starts an edit with an empty unit when none is saved', async () => {
        renderPanel({ ...savedUser, unit: null });
        await open(ADDRESS_COPY.edit);
        expect(field(unit)).toHaveValue('');
    });

    it('lets the browser fill every field in', async () => {
        renderPanel();
        await open();
        expect([street, unit, city, state, zip].map((part) => field(part).getAttribute('autocomplete'))).toEqual([
            'address-line1', 'address-line2', 'address-level2', 'address-level1', 'postal-code',
        ]);
    });

    it('forgets what was typed when it is closed without saving', async () => {
        renderPanel();
        await open();
        await userEvent.type(field(street), '12 Main St');
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        await open();

        expect(field(street)).toHaveValue('');
        expect(requests()).toEqual([]);
    });
});

describe('Address window: mailing label', () => {
    it('is addressed to the customer and fills in as they type', async () => {
        renderPanel();
        const view = await open();
        expect(view.getByText('Jane Doe')).toBeInTheDocument();

        await fill();
        expect(view.getByText('12 Main St, Apt 4B')).toBeInTheDocument();
        expect(view.getByText('New York, NY 10001')).toBeInTheDocument();
    });
});

describe('Address window: postmark', () => {
    const postmarked = () => !dialog()!.querySelector('svg[viewBox="0 0 92 48"]')!.classList.contains('opacity-0');

    it('stamps the label only while the address is complete', async () => {
        renderPanel();
        await open();
        expect(postmarked()).toBe(false);

        await fill({ ...testAddress, unit: '' });
        expect(postmarked()).toBe(true);

        await userEvent.clear(field(city));
        expect(postmarked()).toBe(false);
    });

    it('is not stamped for an address that would be refused', async () => {
        renderPanel();
        await open();
        await fill({ ...testAddress, street: 'PO Box 12' });
        expect(postmarked()).toBe(false);
    });

    it('is only decoration to screen readers', async () => {
        renderPanel(savedUser);
        const view = await open(ADDRESS_COPY.edit);
        expect(view.getByText('Jane Doe').closest('[aria-hidden="true"]')).toBeInTheDocument();
    });
});

describe('Address window: checking', () => {
    it.each([
        ['a PO box', { street: 'PO Box 12' }, street, 'We visit in person, so we need a street address, not a PO box.'],
        ['a street without a number', { street: 'Main St' }, street, 'Please include the house number and street name.'],
        ['odd characters in the unit', { unit: '4B; gate 12' }, unit, 'Please use only letters, numbers and simple punctuation.'],
        ['a state in the city', { city: 'New York, NY' }, city, 'Please enter the city name only.'],
        ['a short ZIP', { zip: '1000' }, zip, 'Please enter a 5-digit ZIP code.'],
    ])('explains %s beside its field, and sends nothing', async (_, change, part, message) => {
        renderPanel();
        await open();
        await fill({ ...testAddress, ...change });
        await save();

        expect(await screen.findAllByRole('alert')).toHaveLength(1);
        expect(field(part)).toHaveAccessibleDescription(message);
        expect(requests()).toEqual([]);
    });


    it('points out every missing field but the unit, and sends nothing', async () => {
        renderPanel();
        await open();
        await save();

        expect(await screen.findAllByRole('alert')).toHaveLength(4);
        expect(field(street)).toHaveAccessibleDescription('Please enter your street address.');
        expect(field(city)).toHaveAccessibleDescription('Please enter your city.');
        expect(field(state)).toHaveAccessibleDescription('Please choose your state.');
        expect(field(zip)).toHaveAccessibleDescription('Please enter a 5-digit ZIP code.');
        for (const part of [street, city, state, zip]) expect(field(part)).toBeInvalid();
        expect(field(unit)).toBeValid();
        expect(field(street)).toHaveFocus();
        expect(requests()).toEqual([]);
    });

    it('says nothing before the first try, and clears an error once it is fixed', async () => {
        renderPanel();
        await open();
        await userEvent.type(field(zip), '123');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        await save();
        await waitFor(() => expect(field(zip)).toBeInvalid());
        await userEvent.type(field(zip), '45');
        await waitFor(() => expect(field(zip)).toBeValid());
    });
});

describe('Address window: saving', () => {
    it('sends the tidied address, closes, and shows it in the row', async () => {
        renderPanel();
        await open();
        await fill({ ...testAddress, street: '  12   Main St ', city: ' New York ' });
        await save();

        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        expect(requests()).toEqual([['PUT', testAddress]]);
        expect(screen.getByText('12 Main St, Apt 4B')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: ADDRESS_COPY.edit })).toBeInTheDocument();
    });

    it('keeps the leading zero of a ZIP code', async () => {
        renderPanel();
        await open();
        await fill({ ...testAddress, zip: '02134' });
        await save();

        await waitFor(() => expect(requests()).toEqual([['PUT', { ...testAddress, zip: '02134' }]]));
    });

    it('does not open again by itself after saving from the dashboard link', async () => {
        renderPanel(newUser, ADD_ADDRESS_ROUTE);
        await fill();
        await save();

        expect(await screen.findByRole('button', { name: ADDRESS_COPY.edit })).toBeInTheDocument();
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    });

    it('starts the next edit from what was just saved', async () => {
        renderPanel(savedUser);
        await open(ADDRESS_COPY.edit);
        await userEvent.clear(field(street));
        await userEvent.type(field(street), '99 Oak Ave');
        await save();
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());

        await open(ADDRESS_COPY.edit);
        expect(field(street)).toHaveValue('99 Oak Ave');
    });

    it('saves with the Enter key, and without a unit', async () => {
        renderPanel();
        await open();
        await fill({ ...testAddress, unit: '' });
        await userEvent.type(field(zip), '{Enter}');

        await waitFor(() => expect(requests()).toEqual([['PUT', { ...testAddress, unit: '' }]]));
        expect(await screen.findByText('12 Main St')).toBeInTheDocument();
    });

    it('sends once, however often it is submitted', async () => {
        routes[SAVE_ADDRESS_ENDPOINT] = 'never';
        renderPanel();
        await open();
        await fill();
        await save();
        const saving = await screen.findByRole('button', { name: COPY.saving });
        expect(saving).toBeDisabled();
        await userEvent.click(saving);
        await userEvent.type(field(zip), '{Enter}');

        expect(requests()).toHaveLength(1);
    });

    it('starts an edit from the saved address and can remove the unit', async () => {
        renderPanel(savedUser);
        await open(ADDRESS_COPY.edit);
        expect([street, unit, city, state, zip].map((part) => field(part).value)).toEqual(Object.values(testAddress));

        await userEvent.clear(field(unit));
        await save();

        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        expect(requests()).toEqual([['PUT', { ...testAddress, unit: '' }]]);
        expect(screen.getByText('12 Main St')).toBeInTheDocument();
    });
});

describe('Address window: failing', () => {
    it.each([
        ['the API refuses it', [400, {}], COPY.errors.invalid],
        ['the server fails', [500, {}], COPY.errors.generic],
        ['the server is out of reach', undefined, COPY.errors.network],
    ] as [string, Reply | undefined, string][])('stays open with everything typed when %s', async (_, reply, message) => {
        if (reply) routes[SAVE_ADDRESS_ENDPOINT] = reply;
        else delete routes[SAVE_ADDRESS_ENDPOINT];
        renderPanel();
        await open();
        await fill();
        await save();

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect([street, unit, city, state, zip].map((part) => field(part).value)).toEqual(Object.values(testAddress));
        expect(screen.getByRole('button', { name: COPY.save })).toBeEnabled();
    });

    it('takes the message away while it tries again', async () => {
        routes[SAVE_ADDRESS_ENDPOINT] = [500, {}];
        renderPanel();
        await open();
        await fill();
        await save();
        await screen.findByRole('alert');

        routes[SAVE_ADDRESS_ENDPOINT] = 'never';
        await save();
        expect(await screen.findByRole('button', { name: COPY.saving })).toBeDisabled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('can be sent again after a failure', async () => {
        routes[SAVE_ADDRESS_ENDPOINT] = [500, {}];
        renderPanel();
        await open();
        await fill();
        await save();
        await screen.findByRole('alert');

        routes[SAVE_ADDRESS_ENDPOINT] = [200];
        await save();
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        expect(requests()).toHaveLength(2);
    });
});
