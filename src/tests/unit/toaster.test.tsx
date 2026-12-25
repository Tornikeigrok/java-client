import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import { Toaster } from '@/ui/toaster';

const sources = import.meta.glob<string>(['/src/**/*.tsx', '!/src/tests/**'], { query: '?raw', import: 'default', eager: true });

describe('Toaster', () => {
    // Regression: main.tsx and App.tsx each had one, and every message showed twice.
    it('is on the page only once', () => {
        const places = Object.entries(sources).flatMap(([file, code]) => Array.from(code.matchAll(/<Toaster\b/g), () => file));
        expect(places).toEqual(['/src/App.tsx']);
    });

    it('shows a title and a description', async () => {
        render(<Toaster />);
        act(() => void toast.success('Request sent.', { description: 'Talk soon.' }));

        expect(await screen.findByText('Request sent.')).toBeInTheDocument();
        expect(screen.getByText('Talk soon.')).toBeInTheDocument();
    });

    it('can be closed before its time is up', async () => {
        render(<Toaster />);
        act(() => void toast.info('Quote declined.'));
        await screen.findByText('Quote declined.');
        // Not userEvent: it presses first, and sonner answers a press with setPointerCapture, which jsdom lacks.
        fireEvent.click(screen.getByRole('button', { name: 'Close toast' }));

        await waitFor(() => expect(screen.queryByText('Quote declined.')).not.toBeInTheDocument());
    });
});
