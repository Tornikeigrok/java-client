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

    it('lists every workplace in order with its spaces', () => {
        const rows = within(screen.getByRole('list', { name: WORKPLACES_DIRECTORY_LABEL })).getAllByRole('listitem');

        expect(rows).toHaveLength(WORKPLACES.length);
        WORKPLACES.forEach(({ name, spaces }, i) => {
            expect(within(rows[i]).getByRole('heading', { level: 3, name })).toBeInTheDocument();
            expect(within(rows[i]).getByText(spaces)).toBeInTheDocument();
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
