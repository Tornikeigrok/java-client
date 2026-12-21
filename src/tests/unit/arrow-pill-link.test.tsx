import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';

const renderLink = (tone?: 'dark' | 'light') =>
    render(
        <MemoryRouter>
            <ArrowPillLink to='/book' tone={tone}>Plan your visit</ArrowPillLink>
        </MemoryRouter>,
    );

describe('ArrowPillLink', () => {
    it('links to its route, named only by its label (the arrow is decorative)', () => {
        renderLink();
        const link = screen.getByRole('link', { name: 'Plan your visit' });
        expect(link).toHaveAttribute('href', '/book');
        expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });

    it('defaults to the dark pill used on light surfaces', () => {
        renderLink();
        expect(screen.getByRole('link')).toHaveClass('bg-[#1C1A17]');
    });

    it('inverts for dark surfaces', () => {
        renderLink('light');
        expect(screen.getByRole('link')).toHaveClass('bg-[#FBFAF7]');
    });
});
