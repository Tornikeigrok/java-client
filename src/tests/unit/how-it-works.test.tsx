import { act, render, screen, within } from '@testing-library/react';
import { LazyMotion, domAnimation, motionValue, type MotionValue } from 'motion/react';
import { MemoryRouter } from 'react-router';
import { HowItWorks } from '@/components/landing/how-it-works';
import { STEPS, STEP_TREADS_PX } from '@/components/landing/constants/landing-body-constants';
import { STEP_SCENES } from '@/components/landing/constants/landing-steps-constants';

const motion = vi.hoisted(() => ({ progress: null as unknown as MotionValue<number>, reduced: false }));
vi.mock('motion/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('motion/react')>()),
    useScroll: () => ({ scrollYProgress: motion.progress }),
    useReducedMotion: () => motion.reduced,
}));

const renderSteps = (reduced = false) => {
    motion.progress = motionValue(0);
    motion.reduced = reduced;
    render(
        <MemoryRouter>
            <LazyMotion features={domAnimation} strict>
                <HowItWorks />
            </LazyMotion>
        </MemoryRouter>,
    );
};

const scrollTo = (progress: number) => act(() => motion.progress.set(progress));
const steps = () => within(screen.getByRole('region', { name: /simple by design/i })).getAllByRole('listitem');
const litSteps = () => steps().flatMap((step, i) => (step.dataset.active === 'true' ? [i] : []));

describe('HowItWorks: scrolling up the stairs', () => {
    it('lights the steps one by one as the line reaches them', () => {
        renderSteps();
        expect(litSteps()).toEqual([]);

        scrollTo(0.1);
        expect(litSteps()).toEqual([0]);
        scrollTo(0.5);
        expect(litSteps()).toEqual([0, 1]);
        scrollTo(1);
        expect(litSteps()).toEqual([0, 1, 2]);
    });

    it('dims them again on the way back up the page', () => {
        renderSteps();
        scrollTo(1);
        scrollTo(0.1);
        expect(litSteps()).toEqual([0]);
    });

    it('lights every step at once for reduced motion', () => {
        renderSteps(true);
        expect(litSteps()).toEqual([0, 1, 2]);
    });

    it('keeps the text of every step in the page before any is lit', () => {
        renderSteps();
        STEPS.forEach((step, i) => {
            expect(within(steps()[i]).getByRole('heading', { level: 3, name: step.title })).toBeInTheDocument();
            expect(within(steps()[i]).getByText(step.body)).toBeInTheDocument();
        });
    });
});

describe('HowItWorks: staircase data', () => {
    it('has one tread and one drawing per step', () => {
        expect(STEP_TREADS_PX).toHaveLength(STEPS.length);
        expect(STEP_SCENES).toHaveLength(STEPS.length);
    });

    it('climbs by the same height each time, or the line breaks between steps', () => {
        const rises = STEP_TREADS_PX.slice(1).map((top, i) => STEP_TREADS_PX[i] - top);
        expect(rises[0]).toBeGreaterThan(0);
        expect(new Set(rises).size).toBe(1);
    });
});
