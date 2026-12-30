import { Suspense } from 'react';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import indexHtml from '../../../index.html?raw';
import sitemap from '../../../public/sitemap.xml?raw';
import App from '@/App';
import { LOGIN_RIGHT, SIGN_IN_META } from '@/components/auth/constants/auth-constants';
import { FOOTER_LEGAL_LINKS } from '@/components/landing/constants/landing-footer-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { HERO_CTA } from '@/components/landing/constants/landing-hero-constants';
import { WORKPLACES_CTA, WORKPLACES_MORE } from '@/components/landing/constants/landing-workplaces-constants';
import { LEGAL_COPY } from '@/components/legal/constants/legal-constants';
import { NOT_FOUND_COPY, NOT_FOUND_META } from '@/constants/not-found';
import { PAGE_META } from '@/constants/page-meta';
import { SITE_URL } from '@/constants/site';
import { withPageMeta } from '@/lib/utils/page-html';
import { stubFetch } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { setMobile } from '../utils/viewport';

const PUBLIC_ROUTES = ['/', '/signin', '/terms', '/privacy', '/contact', '/workplace-organizing'];

const renderApp = (route: string) => renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route });
const pageHeading = (name: RegExp) => screen.findByRole('heading', { level: 1, name });
const signInPage = () => pageHeading(/^sign in\.?$/i);

beforeAll(async () => {
    await Promise.all([
        import('@/components/auth/login'),
        import('@/components/contact/contact'),
        import('@/components/workplace/workplace-page'),
        import('@/pages/not-found-page'),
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

describe('Workplace page', () => {
    const workplacePage = () => pageHeading(/workplace organizing/i);

    it('opens without signing in or calling the server', async () => {
        const fetchMock = stubFetch({});
        renderApp('/workplace-organizing');

        expect(await workplacePage()).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each(['Workplace organizing', WORKPLACES_MORE.label])('opens from the homepage link "%s"', async (name) => {
        renderApp('/');
        await userEvent.click(await screen.findByRole('link', { name }));
        expect(await workplacePage()).toBeInTheDocument();
    });

    it('takes a signed-out visitor from the quote button to sign in', async () => {
        renderApp('/workplace-organizing');
        await workplacePage();
        await userEvent.click(screen.getAllByRole('link', { name: WORKPLACES_CTA.label })[0]);
        expect(await signInPage()).toBeInTheDocument();
    });
});

describe('Canonical address', () => {
    const canonicals = () => [...document.head.querySelectorAll('link[rel="canonical"]')].map((link) => link.getAttribute('href'));
    const addresses = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, address]) => address);

    it.each(addresses)('is %s on that page, once', async (address) => {
        renderApp(new URL(address).pathname);
        await waitFor(() => expect(canonicals()).toEqual([address]));
    });

    it('ignores the query string', async () => {
        renderApp('/contact?utm_source=google');
        await waitFor(() => expect(canonicals()).toEqual([`${SITE_URL}/contact`]));
    });

    it('follows the visitor to the next page', async () => {
        renderApp('/terms');
        await waitFor(() => expect(canonicals()).toEqual([`${SITE_URL}/terms`]));
        await userEvent.click(screen.getByRole('link', { name: `${BRAND_NAME} home` }));
        await pageHeading(/make room.*for living/i);
        await waitFor(() => expect(canonicals()).toEqual([`${SITE_URL}/`]));
    });

    it('is not in index.html, which also serves sign-in, the dashboard and unknown addresses', () => {
        expect(indexHtml).not.toMatch(/canonical/i);
    });
});

describe('Unknown address', () => {
    const robots = () => document.head.querySelector('meta[name="robots"]');

    it.each(['/nope', '/contact/nope', '/dashboard/nope'])('shows the not found page at %s, kept out of search', async (route) => {
        renderApp(route);
        expect(await pageHeading(/nothing here/i)).toBeInTheDocument();
        await waitFor(() => expect(document.title).toBe(NOT_FOUND_META.title));
        expect(robots()).toHaveAttribute('content', 'noindex');
        expect(document.head.querySelector('link[rel="canonical"]')).not.toBeInTheDocument();
    });

    it('leads back to the homepage, which can be indexed', async () => {
        renderApp('/nope');
        await userEvent.click(await screen.findByRole('link', { name: NOT_FOUND_COPY.home.label }));
        expect(await pageHeading(/make room.*for living/i)).toBeInTheDocument();
        await waitFor(() => expect(robots()).not.toBeInTheDocument());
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

describe('Tab title after entering on another page', () => {
    const titleIn = (html: string) => new DOMParser().parseFromString(html, 'text/html').title;
    const pages = Object.entries(PAGE_META);
    let servedTitle: HTMLTitleElement;

    const enterOn = async (page: string, meta: (typeof pages)[number][1]) => {
        servedTitle.textContent = titleIn(withPageMeta(indexHtml, meta));
        renderApp(`/${page}`);
        await screen.findByRole('link', { name: `${BRAND_NAME} home` });
        await waitFor(() => expect(document.title).toBe(meta.title));
    };

    beforeEach(() => {
        servedTitle = document.createElement('title');
        document.head.append(servedTitle);
    });

    afterEach(() => servedTitle.remove());

    it.each(pages)('is the homepage title after going home from %s', async (page, meta) => {
        await enterOn(page, meta);
        await userEvent.click(screen.getByRole('link', { name: `${BRAND_NAME} home` }));
        await pageHeading(/make room.*for living/i);

        await waitFor(() => expect(document.title).toBe(titleIn(indexHtml)));
    });

    it.each(pages)('is the sign-in title after going to sign in from %s', async (page, meta) => {
        await enterOn(page, meta);
        await userEvent.click(screen.getAllByRole('link', { name: LEGAL_COPY.book })[0]);
        await signInPage();

        await waitFor(() => expect(document.title).toBe(SIGN_IN_META.title));
    });
});
