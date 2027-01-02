import indexHtml from '../../../index.html?raw';
import sitemap from '../../../public/sitemap.xml?raw';
import { CONTACT_META } from '@/components/contact/constants/contact-constants';
import { FAQS } from '@/components/landing/constants/landing-body-constants';
import { FOOTER_TAGLINE } from '@/components/landing/constants/landing-footer-constants';
import { HERO_EYEBROW, HERO_SUBTEXT } from '@/components/landing/constants/landing-hero-constants';
import { WORKPLACE_HERO, WORKPLACE_META } from '@/components/workplace/constants/workplace-constants';
import { PRIVACY } from '@/components/legal/constants/privacy-constants';
import { TERMS } from '@/components/legal/constants/terms-constants';
import { HOME_SERVICES } from '@/components/services/constants/home-services-constants';
import { HOME_TITLE, PAGE_META } from '@/constants/page-meta';
import { HOME_BASE, SERVICE_AREA } from '@/constants/service-area';
import { withPageMeta } from '@/lib/utils/page-html';

const readMeta = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const content = (selector: string) => doc.head.querySelector(selector)?.getAttribute('content');
    return {
        title: doc.title,
        description: content('meta[name="description"]'),
        ogTitle: content('meta[property="og:title"]'),
        ogDescription: content('meta[property="og:description"]'),
    };
};

const home = readMeta(indexHtml);
const pages = Object.entries(PAGE_META);

describe('withPageMeta', () => {
    it.each(pages)('gives %s its own title and description, in search and in link previews', (_, meta) => {
        expect(readMeta(withPageMeta(indexHtml, meta))).toEqual({
            title: meta.title,
            description: meta.description,
            ogTitle: meta.title,
            ogDescription: meta.description,
        });
    });

    it('changes nothing else on the page', () => {
        const [, meta] = pages[0];
        const homeMeta = { title: home.title, description: home.description! };
        expect(withPageMeta(withPageMeta(indexHtml, meta), homeMeta)).toBe(withPageMeta(indexHtml, homeMeta));
        expect(withPageMeta(indexHtml, meta)).toContain('<div id="root"></div>');
    });

    it('keeps special characters as plain text', () => {
        const meta = { title: 'A & B <script> $1 $&', description: 'Say "hello" & <b>go</b> $2' };
        expect(readMeta(withPageMeta(indexHtml, meta))).toMatchObject(meta);
    });

    it.each([
        ['title', /<title>[^<]*<\/title>/],
        ['description', /<meta\s+name="description"[^>]*>/],
        ['link preview title', /<meta\s+property="og:title"[^>]*>/],
        ['link preview description', /<meta\s+property="og:description"[^>]*>/],
    ])('stops the build when index.html loses its %s', (_, tag) => {
        expect(() => withPageMeta(indexHtml.replace(tag, ''), PAGE_META.contact)).toThrow(/no tag matching/);
    });
});

describe('page metadata: regressions', () => {
    it('never repeats a title or description between pages', () => {
        const all = [home, ...Object.values(PAGE_META)];
        expect(new Set(all.map(({ title }) => title)).size).toBe(all.length);
        expect(new Set(all.map(({ description }) => description)).size).toBe(all.length);
    });

    it.each([['home', home] as const, ...pages])('%s has a title and description short enough for search results', (_, { title, description }) => {
        expect(title.length).toBeLessThanOrEqual(60);
        expect(description!.length).toBeGreaterThanOrEqual(70);
        expect(description!.length).toBeLessThanOrEqual(160);
    });

    it('mentions workplaces next to homes on the home, contact, terms and privacy pages', () => {
        expect(home.description).toMatch(/home and office/i);
        for (const { description } of [PAGE_META.contact, PAGE_META.terms, PAGE_META.privacy]) expect(description).toContain('home or workplace');
    });

    it('covers every page in the sitemap besides home', () => {
        const paths = [...sitemap.matchAll(/<loc>https:\/\/dwellody\.com\/([^<]*)<\/loc>/g)].map(([, path]) => path).filter(Boolean);
        expect(paths.sort()).toEqual(Object.keys(PAGE_META).sort());
    });

    it('shows the same metadata once the app has loaded', () => {
        expect(HOME_TITLE).toBe(home.title);
        expect(CONTACT_META).toEqual(PAGE_META.contact);
        expect(WORKPLACE_META).toEqual(PAGE_META['workplace-organizing']);
        expect(TERMS.meta).toEqual(PAGE_META.terms);
        expect(PRIVACY.meta).toEqual(PAGE_META.privacy);
    });
});

describe('service area copy', () => {
    const areaAnswer = FAQS.find(({ q }) => /which areas/i.test(q))!.a;

    it('names the four main places, home base first', () => {
        expect(SERVICE_AREA).toBe('North Bethesda, Bethesda, Rockville and Chevy Chase');
        expect(SERVICE_AREA.startsWith(HOME_BASE)).toBe(true);
    });

    it.each(Object.entries({
        'the hero': HERO_SUBTEXT.places,
        'the footer': FOOTER_TAGLINE,
        'the FAQ': areaAnswer,
        'the contact description': PAGE_META.contact.description,
        'the workplace description': PAGE_META['workplace-organizing'].description,
    }))('%s lists the service area', (_, text) => {
        expect(text).toContain(SERVICE_AREA);
    });

    it('names the area in the homepage description, the same in search and link previews', () => {
        expect(home.description).toContain(`the ${HOME_BASE}, Rockville and Chevy Chase area`);
        expect(home.ogDescription).toBe(home.description);
    });

    it('puts the home base in the homepage title and heading', () => {
        expect(home.title).toContain(HOME_BASE);
        expect(home.ogTitle).toBe(home.title);
        expect(HERO_EYEBROW).toContain(HOME_BASE);
    });

    it('targets workplace searches on the workplace page and home searches on the homepage', () => {
        expect(PAGE_META['workplace-organizing'].title).toMatch(/^Workplace Organizer in North Bethesda/);
        expect(home.title).toMatch(/^Home Organizer in North Bethesda/);
    });

    it.each([
        ['closet-organizing', /^Closet Organizer in North Bethesda/],
        ['kitchen-pantry-organizing', /^Kitchen & Pantry Organizer in North Bethesda/],
        ['garage-basement-organizing', /^Garage & Basement Organizer in North Bethesda/],
        ['whole-home-organizing', /^Home Decluttering & Organizing in Bethesda/],
    ] as const)('targets its own searches on /%s, and names the service area', (slug, title) => {
        expect(PAGE_META[slug].title).toMatch(title);
        expect(PAGE_META[slug].description).toContain(SERVICE_AREA);
        expect(HOME_SERVICES[slug].meta).toEqual(PAGE_META[slug]);
    });

    it('offers places further out only on request', () => {
        expect(areaAnswer).toMatch(/Gaithersburg, Germantown or Washington, DC\? Contact us/);
    });

    it('targets Rockville in the homepage title and every service page eyebrow', () => {
        expect(home.title).toContain('Rockville, MD');
        for (const { hero } of [...Object.values(HOME_SERVICES), { hero: WORKPLACE_HERO }]) expect(hero.eyebrow).toContain('Rockville, MD');
    });
});
