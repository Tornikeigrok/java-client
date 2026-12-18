import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { LandingPage } from '@/pages/landing-page';

describe('LandingPage', () => {
    // true if a appears before b in the page
    const isBefore = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

    it('renders header, hero, body, footer in order', () => {
      render(<MemoryRouter><LandingPage /></MemoryRouter>);

      const header = screen.getByRole('banner');        // <header>
      const hero = screen.getByRole('heading', { level: 1 });  // hero's <h1>
      const body = document.getElementById('services')!;       // first body section
      const footer = screen.getByRole('contentinfo');   // <footer>

      expect(isBefore(header, hero)).toBe(true);
      expect(isBefore(hero, body)).toBe(true);
      expect(isBefore(body, footer)).toBe(true);
    });  

    it('services link points to the services section', () => {
        render(
            <MemoryRouter>
                <LandingPage />
            </MemoryRouter>
        );

        // Footer has a "Services" link too, so search only inside the header nav.
        const nav = screen.getByRole('navigation', { name: 'Main' });
        const link = within(nav).getByRole('link', { name: 'Services' });
        const targetId = link.getAttribute('href')!.slice(1);

        expect(document.getElementById(targetId)).toBeInTheDocument();
    });
});
