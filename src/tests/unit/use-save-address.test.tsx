import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { ADDRESS_SAVED_TOAST, SAVE_ADDRESS_ENDPOINT } from '@/components/settings/constants/address-constants';
import { useSaveAddress } from '@/components/settings/hooks/use-save-address';
import { Toaster } from '@/ui/toaster';
import { noAddress, testAddress } from '../utils/address';
import { callsTo, stubFetch } from '../utils/fetch';
import { createWrapper } from '../utils/render';
import { testUser } from '../utils/user';

const newUser: SignInResponse = { ...testUser, ...noAddress };

const renderSave = (user: SignInResponse | null = newUser, client?: QueryClient) => {
    const context = createWrapper({ client });
    context.client.setQueryData(ME_QUERY_KEY, user);
    return { client: context.client, ...renderHook(() => useSaveAddress(), { wrapper: context.wrapper }) };
};

afterEach(() => vi.unstubAllGlobals());

describe('useSaveAddress', () => {
    it('puts every field under the name the API expects', async () => {
        const fetchMock = stubFetch({ [SAVE_ADDRESS_ENDPOINT]: [200] });
        const { result } = renderSave();
        act(() => result.current.mutate({ ...testAddress, zip: '02134' }));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(callsTo(fetchMock, SAVE_ADDRESS_ENDPOINT)).toEqual([
            ['PUT', { street: '12 Main St', unit: 'Apt 4B', city: 'New York', state: 'NY', zip: '02134' }],
        ]);
    });

    it('succeeds on an empty response body', async () => {
        vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.reject(new SyntaxError('Unexpected end of JSON input')),
        })));
        const { result, client } = renderSave();
        act(() => result.current.mutate(testAddress));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...newUser, ...testAddress }));
    });

    it('stores an empty unit as missing and drops the old one', async () => {
        stubFetch({ [SAVE_ADDRESS_ENDPOINT]: [200] });
        const { result, client } = renderSave({ ...testUser, ...testAddress });
        act(() => result.current.mutate({ ...testAddress, unit: '' }));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...testUser, ...testAddress, unit: null }));
    });

    it('does not sign anyone in if the user logged out before the reply', async () => {
        stubFetch({ [SAVE_ADDRESS_ENDPOINT]: [200] });
        const { result, client } = renderSave(null);
        act(() => result.current.mutate(testAddress));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(client.getQueryData(ME_QUERY_KEY)).toBeNull();
    });

    it('says the address is saved', async () => {
        stubFetch({ [SAVE_ADDRESS_ENDPOINT]: [200] });
        render(<Toaster />);
        const { result } = renderSave();
        act(() => result.current.mutate(testAddress));

        expect(await screen.findByText(ADDRESS_SAVED_TOAST.title)).toBeInTheDocument();
        expect(screen.getByText(ADDRESS_SAVED_TOAST.description)).toBeInTheDocument();
    });

    it.each([400, 401, 404, 500])('changes nothing and claims nothing on a %i', async (status) => {
        stubFetch({ [SAVE_ADDRESS_ENDPOINT]: [status, {}] });
        render(<Toaster />);
        const { result, client } = renderSave();
        act(() => result.current.mutate(testAddress));

        await waitFor(() => expect(result.current.error?.status).toBe(status));
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(newUser);
        expect(screen.queryByText(ADDRESS_SAVED_TOAST.title)).not.toBeInTheDocument();
    });
});
