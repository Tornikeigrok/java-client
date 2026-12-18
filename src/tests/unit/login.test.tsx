import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Login } from '@/components/auth/login/login';
import { SERIF_FONT_URL } from '@/components/landing/constants/landing-header-constants';

describe('Login page', () => {
    beforeEach(() => {
        render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );
    });

    it('renders the side panel and the form inside one main area', () => {
        const main = within(screen.getByRole('main'));
        expect(main.getByRole('complementary')).toBeInTheDocument();
        expect(main.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('loads the serif font itself, for visitors who land here directly', () => {
        // React 19 hoists <link precedence> into <head>. Compare href directly: jsdom's selector
        // engine chokes on the ';' and '@' in the font URL inside [href="..."].
        const stylesheets = [...document.querySelectorAll('link[rel="stylesheet"]')];
        expect(stylesheets.some((link) => link.getAttribute('href') === SERIF_FONT_URL)).toBe(true);
    });
});
