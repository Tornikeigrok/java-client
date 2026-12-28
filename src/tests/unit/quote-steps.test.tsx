import { render, screen } from '@testing-library/react';
import { QuoteSteps } from '@/components/quotes/components/quote-steps';
import { QUOTE_COPY, QUOTE_STEPS } from '@/components/quotes/constants/quotes-constants';
import type { QuoteStage } from '@/components/quotes/hooks/use-quote';

const DONE = ' (done)';

describe('QuoteSteps', () => {
    it.each<[QuoteStage, number, number]>([
        // status, current step, checked steps
        ['SENT', 1, 1],
        ['ACCEPTED', 2, 3],
        ['COMPLETED', 2, 3],
        ['DECLINED', 2, 2],
        ['EXPIRED', 2, 2],
        ['CANCELLED', 2, 2],
    ])('shows how far a %s quote got', (status, current, checked) => {
        render(<QuoteSteps status={status} />);
        const steps = screen.getAllByRole('listitem');

        expect(screen.getByRole('list', { name: QUOTE_COPY.steps })).toBeInTheDocument();
        expect(steps.map(({ textContent }) => textContent)).toEqual(QUOTE_STEPS[status].map((label, i) => (i < current ? label + DONE : label)));
        expect(steps.map((step) => step.getAttribute('aria-current'))).toEqual(steps.map((_, i) => (i === current ? 'step' : null)));
        expect(steps.map((step) => !!step.querySelector('svg'))).toEqual(steps.map((_, i) => i < checked));
    });
});
