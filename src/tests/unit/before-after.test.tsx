import { render, screen } from '@testing-library/react';
import { BeforeAfter } from '@/components/landing/before-after';
import { BEFORE_AFTER } from '@/components/landing/constants/landing-body-constants';

describe('BeforeAfter', () => {
    beforeEach(() => {
        render(<BeforeAfter />);
    });

    it('is a region named by its whole headline', () => {
        expect(screen.getByRole('region', { name: `${BEFORE_AFTER.title} ${BEFORE_AFTER.accent}` })).toBeInTheDocument();
        expect(screen.getByText(BEFORE_AFTER.body)).toBeInTheDocument();
    });

    it('shows the messy pantry before the tidy one, each described', () => {
        const before = screen.getByAltText(BEFORE_AFTER.before.alt);
        const after = screen.getByAltText(BEFORE_AFTER.after.alt);
        expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('loads both photos late and with a set size, so the page never jumps', () => {
        for (const { alt, width, height } of [BEFORE_AFTER.before, BEFORE_AFTER.after]) {
            const photo = screen.getByAltText(alt);
            expect(photo).toHaveAttribute('loading', 'lazy');
            expect(photo).toHaveAttribute('width', String(width));
            expect(photo).toHaveAttribute('height', String(height));
        }
    });
});
