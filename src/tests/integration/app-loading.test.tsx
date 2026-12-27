import { screen } from '@testing-library/react';
import App from '@/App';
import { stubFetch } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

beforeEach(() => {
    stubFetch({ '/api/auth/validate': [401, {}] });
    vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

describe('Opening a page whose code is still downloading', () => {
    it('shows a spinner instead of a blank screen, then the page', async () => {
        renderWithProviders(<App />, { route: '/terms' });

        expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
        expect(await screen.findByRole('heading', { level: 1, name: /terms of service/i }, { timeout: 15_000 })).toBeInTheDocument();
        expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument();
    }, 20_000);
});
