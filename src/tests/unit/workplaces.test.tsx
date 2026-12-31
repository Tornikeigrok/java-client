import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import {
    WORKPLACES,
    WORKPLACES_CONTACT,
    WORKPLACES_CTA,
    WORKPLACES_DIRECTORY_LABEL,
    WORKPLACES_HEADING,
    WORKPLACES_MORE,
    WORKPLACES_NOTE,
} from '@/components/landing/constants/landing-workplaces-constants';
import { Workplaces } from '@/components/landing/workplaces';

beforeEach(() => {
    render(
        <MemoryRouter>
            <Workplaces />
        </MemoryRouter>
    );
});

describe('Workplaces', () => {
    it('is a region named by its only h2, with its text', () => {
        const name = `${WORKPLACES_HEADING.title} ${WORKPLACES_HEADING.accent}`;

        expect(screen.getByRole('region', { name })).toHaveAttribute('id', 'workplaces');
        expect(screen.getAllByRole('heading', { level: 2 })).toEqual([screen.getByRole('heading', { level: 2, name })]);
        expect(screen.getByText(WORKPLACES_HEADING.eyebrow)).toBeInTheDocument();
        expect(screen.getByText(WORKPLACES_HEADING.body)).toBeInTheDocument();
    });

    it('has a tab for every workplace, in order, each with its spaces', () => {
        const tabs = within(screen.getByRole('tablist', { name: WORKPLACES_DIRECTORY_LABEL })).getAllByRole('tab');

        expect(tabs.map(({ textContent }) => textContent)).toEqual(WORKPLACES.map(({ name }) => name));
        WORKPLACES.forEach(({ spaces }, i) => {
            const panel = document.getElementById(tabs[i].getAttribute('aria-controls')!)!;
            spaces.forEach(({ name, covers }) => {
                expect(within(panel).getByText(name, { selector: 'h4' })).toBeInTheDocument();
                expect(within(panel).getByText(covers)).toBeInTheDocument();
            });
        });
    });

    it('links to a quote, the contact page and the workplace page', () => {
        expect(screen.getByRole('link', { name: WORKPLACES_CTA.label })).toHaveAttribute('href', '/signin');
        expect(screen.getByRole('link', { name: WORKPLACES_CONTACT.label })).toHaveAttribute('href', '/contact');
        expect(screen.getByRole('link', { name: WORKPLACES_MORE.label })).toHaveAttribute('href', '/workplace-organizing');
    });

    it('says healthcare work is non-clinical', () => {
        expect(screen.getByText(WORKPLACES_NOTE)).toHaveTextContent(/non-clinical/);
    });
});
