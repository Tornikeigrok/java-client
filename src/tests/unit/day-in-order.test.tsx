import { act, render, screen, waitFor, within } from '@testing-library/react';
import { LazyMotion, domAnimation, motionValue, type MotionValue } from 'motion/react';
import { MemoryRouter } from 'react-router';
import { DayInOrder } from '@/components/landing/day-in-order';
import { DAY_HEADING, DAY_MOMENTS, DAY_ROOMS, DAY_SKIES } from '@/components/landing/constants/landing-day-constants';
import { HERO_CTA, HERO_HOUSE } from '@/components/landing/constants/landing-hero-constants';

// jsdom has no layout, so a real scroll can't move the day along. Only useScroll is replaced: tests set its progress (0 to 1).
const scroll = vi.hoisted(() => ({ progress: null as unknown as MotionValue<number> }));
vi.mock('motion/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('motion/react')>()),
    useScroll: () => ({ scrollYProgress: scroll.progress }),
}));

const LAST = DAY_MOMENTS.length - 1;
// Motion writes the clock on its next animation frame, which can lag when the whole suite runs in parallel.
const FRAME = { timeout: 3000 };

const scrollTo = (progress: number) => act(() => scroll.progress.set(progress));
// The middle of a moment's share of the scroll, or another point in it (0 = its start, 1 = its end).
const at = (moment: number, point = 0.5) => (moment + point) / DAY_MOMENTS.length;

const section = () => screen.getByRole('region', { name: `${DAY_HEADING.title} ${DAY_HEADING.accent}` });
const query = (selector: string) => section().querySelector<HTMLElement>(selector)!;
const moments = () => within(section()).getAllByRole('listitem');
const activeMoments = () => moments().flatMap((li, i) => (li.dataset.active === 'true' ? [i] : []));
const visibleSkies = () => Object.keys(DAY_SKIES).filter((sky) => query(`[data-sky="${sky}"]`).style.opacity === '1');
const litRooms = () => DAY_ROOMS.map((room) => room.layer).filter((layer) => query(`[data-room="${layer}"]`).style.opacity === '1');
const clock = () => query('[data-clock]');

beforeEach(() => {
    scroll.progress = motionValue(0);
    render(
        <MemoryRouter>
            <LazyMotion features={domAnimation} strict>
                <DayInOrder />
            </LazyMotion>
        </MemoryRouter>,
    );
});

describe('DayInOrder: content', () => {
    it('is a region named by its heading', () => {
        expect(section()).toHaveAttribute('id', 'ordinary-day');
        expect(within(section()).getByRole('heading', { level: 2 })).toHaveTextContent(`${DAY_HEADING.title} ${DAY_HEADING.accent}`);
    });

    it('keeps every moment readable in the page, in order, whatever is on screen', () => {
        const items = moments();
        expect(items).toHaveLength(DAY_MOMENTS.length);
        DAY_MOMENTS.forEach((moment, i) => {
            expect(within(items[i]).getByRole('heading', { level: 3, name: moment.title })).toBeInTheDocument();
            expect(within(items[i]).getByText(moment.body)).toBeInTheDocument();
        });
    });

    it('gives each moment its time as text, since the big clock is hidden from screen readers', () => {
        const times = moments().map((li) => li.querySelector('time')!.textContent);
        expect(times).toEqual(['6:45 am', '7:30 am', '1:00 pm', '6:40 pm', '10:15 pm']);
        expect(clock()).toHaveAttribute('aria-hidden', 'true');
    });
});

describe('DayInOrder: scrolling through the day', () => {
    it('starts on the first moment', () => {
        expect(activeMoments()).toEqual([0]);
        expect(clock()).toHaveTextContent('6:45am');
    });

    it.each(DAY_MOMENTS.map((moment, i) => [moment.title, i] as const))('"%s" sets its copy, sky, lights and camera', (_, i) => {
        const { sky, dark, lit, camera } = DAY_MOMENTS[i];
        scrollTo(at(i));

        expect(activeMoments()).toEqual([i]);
        expect(visibleSkies()).toEqual([sky]);
        expect(query('[data-night-copy]').style.opacity).toBe(String(dark));
        expect([...litRooms()].sort()).toEqual([...lit].sort());
        expect(query('[data-camera]').style.transform).toBe(`scale(${camera.scale}) translate(${-camera.x}%, ${-camera.y}%)`);
    });

    it('changes moment exactly at the boundary, not before', () => {
        for (let i = 1; i <= LAST; i++) {
            scrollTo(at(i, -0.01));
            expect(activeMoments()).toEqual([i - 1]);
            scrollTo(at(i, 0.01));
            expect(activeMoments()).toEqual([i]);
        }
    });

    it('stays on the last moment at the very end of the scroll', () => {
        scrollTo(1);
        expect(activeMoments()).toEqual([LAST]);
        expect(visibleSkies()).toEqual([DAY_MOMENTS[LAST].sky]);
    });

    it('plays backwards when scrolled back up', async () => {
        scrollTo(1);
        await waitFor(() => expect(clock()).toHaveTextContent('10:15pm'), FRAME);

        scrollTo(0);
        expect(activeMoments()).toEqual([0]);
        expect(visibleSkies()).toEqual([DAY_MOMENTS[0].sky]);
        await waitFor(() => expect(clock()).toHaveTextContent('6:45am'), FRAME);
    });

    it('has one scroll stop per moment, each in the middle of its share of the scroll', () => {
        const stops = [...section().querySelectorAll<HTMLElement>('[data-stop]')];
        // The panel is one screen tall, so the scroll distance is the track's height minus 100svh.
        const distance = parseFloat(stops[0].parentElement!.style.height) - 100;
        expect(stops.map((stop) => parseFloat(stop.style.top) / distance)).toEqual(DAY_MOMENTS.map((_, i) => at(i)));
    });

    it('shows the moon and clouds only at night', () => {
        DAY_MOMENTS.forEach((moment, i) => {
            scrollTo(at(i));
            for (const part of ['[data-moon]', '[data-clouds]']) {
                expect(query(part).classList.contains('opacity-0')).toBe(moment.sky !== 'night');
            }
        });
    });
});

describe('DayInOrder: clock', () => {
    it.each([
        ['7:30am', 1],
        ['1:00pm', 2],
        ['6:40pm', 3],
        ['10:15pm', 4],
    ])('rests on %s around the middle of its moment', async (time, i) => {
        scrollTo(at(i, 0.35));
        await waitFor(() => expect(clock()).toHaveTextContent(time), FRAME);

        // Go elsewhere first, so the second check can't pass on a leftover value.
        scrollTo(i === LAST ? 0 : 1);
        await waitFor(() => expect(clock()).not.toHaveTextContent(time), FRAME);
        scrollTo(at(i, 0.65));
        await waitFor(() => expect(clock()).toHaveTextContent(time), FRAME);
    });

    it('runs through the times in between, reading noon as 12:00 pm', async () => {
        // Between 7:30 am (rests until 1.7 fifths) and 1:00 pm (rests from 2.3 fifths), noon is 270 of the 330 minutes along.
        scrollTo((1.7 + 0.6 * (270 / 330)) / DAY_MOMENTS.length);
        await waitFor(() => expect(clock()).toHaveTextContent('12:00pm'), FRAME);
    });
});

describe('DayInOrder: booking link', () => {
    const link = () => within(section()).getByRole('link', { name: HERO_CTA.label });

    it('goes to booking, and can only be reached once the last moment shows', () => {
        expect(link()).toHaveAttribute('href', HERO_CTA.to);
        for (let i = 0; i < LAST; i++) {
            scrollTo(at(i));
            expect(link().closest('[inert]')).not.toBeNull();
        }

        scrollTo(at(LAST));
        expect(link().closest('[inert]')).toBeNull();
    });
});

describe('DayInOrder: house images', () => {
    const images = () => [...section().querySelectorAll('img')];

    it('are decorative, lazy and sized, so they cost nothing up front and never shift the page', () => {
        expect(images().length).toBeGreaterThan(0);
        for (const img of images()) {
            expect(img).toHaveAttribute('alt', '');
            expect(img.closest('[aria-hidden="true"]')).not.toBeNull();
            expect(img).toHaveAttribute('loading', 'lazy');
            expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
            expect(Number(img.getAttribute('height'))).toBeGreaterThan(0);
        }
    });

    it('draw every layer of the house by day and by night', () => {
        const night = query('[data-night-copy]').querySelectorAll('img');
        expect(night).toHaveLength(HERO_HOUSE.layers.length);
        expect(query('[data-camera]').querySelectorAll('img')).toHaveLength(HERO_HOUSE.layers.length * 2 + DAY_ROOMS.length);
    });

    it('all point to files that exist in /public', () => {
        // Lazy glob: only the file names are read, nothing is loaded.
        const files = Object.keys(import.meta.glob('/public/day-house/*')).map((path) => path.replace('/public', ''));
        const sources = [...section().querySelectorAll('source')].flatMap((s) => s.srcset.split(', ').map((entry) => entry.split(' ')[0]));
        const urls = new Set([...sources, ...images().map((img) => img.getAttribute('src')!)]);

        expect(urls.size).toBeGreaterThan(0);
        for (const url of urls) expect(files).toContain(url);
    });
});

// The data drives everything above, so guard the rules it has to follow.
describe('day data', () => {
    it('runs forward within a single day', () => {
        const minutes = DAY_MOMENTS.map((m) => m.minutes);
        expect(minutes).toEqual([...new Set(minutes)].sort((a, b) => a - b));
        expect(minutes[0]).toBeGreaterThanOrEqual(0);
        expect(minutes[LAST]).toBeLessThan(24 * 60);
    });

    it('lights only rooms that have an outline, and keeps darkness between 0 and 1', () => {
        const rooms = DAY_ROOMS.map((room) => room.layer);
        for (const moment of DAY_MOMENTS) {
            for (const layer of moment.lit) expect(rooms).toContain(layer);
            expect(moment.dark).toBeGreaterThanOrEqual(0);
            expect(moment.dark).toBeLessThanOrEqual(1);
        }
    });

    it('saves the whole house for the last moment, at night', () => {
        expect(DAY_MOMENTS.filter((m) => m.camera.scale < 1)).toEqual([DAY_MOMENTS[LAST]]);
        expect(DAY_MOMENTS[LAST].sky).toBe('night');
    });
});
