import { render } from '@testing-library/react';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { Wordmark } from '@/ui/wordmark';

describe('Wordmark', () => {
    it('puts the logo icon before the full brand name', () => {
        const { container } = render(<Wordmark />);
        expect(container).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(container.firstElementChild!.firstElementChild!.tagName).toBe('svg');
    });

    it('hides the icon from screen readers', () => {
        const { container } = render(<Wordmark />);
        expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });
});
