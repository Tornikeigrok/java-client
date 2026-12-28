import { Suspense } from 'react';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { LOGIN_RIGHT } from '@/components/auth/constants/auth-constants';
import { FOOTER_LEGAL_LINKS } from '@/components/landing/constants/landing-footer-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { HERO_CTA } from '@/components/landing/constants/landing-hero-constants';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { stubFetch } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { setMobile } from '../utils/viewport';

const PUBLIC_ROUTES = ['/', '/signin', '/terms', '/privacy', '/contact'];

const renderApp = (route: string) => renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
const pageHeading = (name: RegExp) => screen.findByRole('heading', { level: 1, name });
const signInPage = () => pageHeading(/^sign in\.?$/i);

beforeAll(async () => {
    await Promise.all([
        import('@/components/auth/login'),
        import('@/pages/terms-page'),
        import('@/pages/privacy-page'),
    ]);
}, 30_000);

beforeEach(() => {
    stubFetch({ '/api/auth/validate': [401, {}] });
    vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

describe('Legal pages', () => {
    it.each([
        ['/terms', /terms of service/i],
        ['/privacy', /privacy policy/i],
    ])('opens %s without signing in', async (route, heading) => {
        renderApp(route);
        expect(await pageHeading(heading)).toBeInTheDocument();
    });

    it.each([
        ['Terms', /terms of service/i],
        ['Privacy', /privacy policy/i],
    ])('opens %s from the landing footer', async (label, heading) => {
        renderApp('/');
        await userEvent.click(within(await screen.findByRole('contentinfo')).getByRole('link', { name: label }));
        expect(await pageHeading(heading)).toBeInTheDocument();
    });

    it('goes from one to the other, and back home', async () => {
        renderApp('/terms');
        await pageHeading(/terms of service/i);
        const legal = within(screen.getByRole('navigation', { name: LEGAL_COPY.legalNav }));
        await userEvent.click(legal.getByRole('link', { name: FOOTER_LEGAL_LINKS[0].label }));
        await pageHeading(/privacy policy/i);

        await userEvent.click(screen.getByRole('link', { name: `${BRAND_NAME} home` }));
        expect(await pageHeading(/make room.*for living/i)).toBeInTheDocument();
    });
});

describe('Landing page: regressions', () => {
    const pageLinks = () => [
        ...new Set(
            screen
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')!)
                .filter((href) => href.startsWith('/')),
        ),
    ];

    it.each([
        ['desktop', false],
        ['mobile', true],
    ])('only links to pages that exist on %s', async (_, mobile) => {
        act(() => setMobile(mobile));
        renderApp('/');
        await pageHeading(/make room.*for living/i);

        expect(pageLinks()).toContain('/signin');
        expect(pageLinks().filter((href) => !PUBLIC_ROUTES.includes(href))).toEqual([]);
    });

    it('takes a signed-out visitor from the main button to sign in', async () => {
        renderApp('/');
        const [button] = await screen.findAllByRole('link', { name: HERO_CTA.label });
        await userEvent.click(button);

        expect(await signInPage()).toBeInTheDocument();
        expect(screen.getByRole('button', { name: LOGIN_RIGHT.submit })).toBeInTheDocument();
    });
});
