import { screen, within } from '@testing-library/react';
import { Login } from '@/components/auth/login';
import { renderWithProviders } from '../utils/render';

describe('Login page', () => {
    beforeEach(() => {
        renderWithProviders(<Login />);
    });

    it('renders the side panel and the form inside one main area', () => {
        const main = within(screen.getByRole('main'));
        expect(main.getByRole('complementary')).toBeInTheDocument();
        expect(main.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
});
