import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import {
    WORKPLACES,
    WORKPLACES_AND_MORE,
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

    it('says in every tab that the four spaces are not the only ones', () => {
        const panels = screen.getAllByRole('tabpanel', { hidden: true });

        WORKPLACES.forEach(({ more }, i) => {
            expect(more).toMatch(/any other (non-clinical )?space/);
            expect(within(panels[i]).getByText(more)).toHaveTextContent(`${WORKPLACES_AND_MORE} ${more}`);
        });
    });

    it('offers clinics and hospitals more non-clinical spaces only', () => {
        expect(WORKPLACES.find(({ name }) => /clinics/i.test(name))!.more).toMatch(/any other non-clinical space/);
    });

    it('links to a quote, the contact page and the workplace page', () => {
        expect(screen.getByRole('link', { name: WORKPLACES_CTA.label })).toHaveAttribute('href', '/contact?service=Workplace');
        expect(screen.getByRole('link', { name: WORKPLACES_CONTACT.label })).toHaveAttribute('href', '/contact');
        expect(screen.getByRole('link', { name: WORKPLACES_MORE.label })).toHaveAttribute('href', '/workplace-organizing');
    });

    it('says healthcare work is non-clinical', () => {
        expect(screen.getByText(WORKPLACES_NOTE)).toHaveTextContent(/non-clinical/);
    });
});

describe('Workplaces: keyboard', () => {
    const tab = (i: number) => screen.getByRole('tab', { name: WORKPLACES[i].name });

    it('moves between tabs with the arrow keys, Home and End', async () => {
        const user = userEvent.setup();
        const last = WORKPLACES.length - 1;
        await user.click(tab(0));

        for (const [key, target] of [['ArrowRight', 1], ['ArrowLeft', 0], ['ArrowLeft', last], ['Home', 0], ['End', last]] as const) {
            await user.keyboard(`{${key}}`);
            expect(tab(target)).toHaveFocus();
            expect(tab(target)).toHaveAttribute('aria-selected', 'true');
        }
    });

    it.each(['altKey', 'ctrlKey', 'metaKey'])('leaves arrow shortcuts with %s to the browser', (modifier) => {
        const notPrevented = fireEvent.keyDown(tab(0), { key: 'ArrowLeft', [modifier]: true });

        expect(notPrevented).toBe(true);
        expect(tab(0)).toHaveAttribute('aria-selected', 'true');
    });
});
