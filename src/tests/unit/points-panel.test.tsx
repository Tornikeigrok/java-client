import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PointsPanel } from '@/components/settings/components/points-panel';
import { POINTS_COPY as COPY, POINTS_ENDPOINT } from '@/components/settings/constants/settings-constants';
import type { Points } from '@/components/settings/hooks/use-points';
import { pointsHeadline } from '@/components/settings/utils/settings-utils';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const account = (points: number, rules: Partial<Points> = {}): Points => ({ points, pointsPerVisit: 100, pointsPerWorkplaceVisit: 75, freeVisitAt: 500, ...rules });

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderPanel = (reply: Reply) => {
    routes[POINTS_ENDPOINT] = reply;
    return renderWithProviders(<PointsPanel />);
};

const renderLoaded = async (points: Points) => {
    renderPanel([200, points]);
    return screen.findByRole('progressbar', { name: COPY.progress });
};

const fills = (bar: HTMLElement) => Array.from(bar.children, (segment) => (segment.firstElementChild as HTMLElement).style.width);

beforeEach(() => {
    routes = {};
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('pointsHeadline', () => {
    it.each([
        [0, COPY.left(5)],
        [100, COPY.left(4)],
        [250, COPY.left(3)],
        [399, COPY.left(2)],
        [400, COPY.almost],
        [499, COPY.almost],
        [500, COPY.free],
        [700, COPY.free],
    ])('with %i points', (points, headline) => {
        expect(pointsHeadline(account(points))).toBe(headline);
    });

    it.each([0, 400])('counts home visits with %i points, since a workplace visit earns fewer', (points) => {
        expect(pointsHeadline(account(points))).toMatch(/home visit/);
    });

    it('follows the rules the server sends', () => {
        expect(pointsHeadline(account(200, { pointsPerVisit: 200, freeVisitAt: 1000 }))).toBe(COPY.left(4));
    });
});

describe('PointsPanel: loading and failed', () => {
    it('shows a short message while loading', () => {
        renderPanel('never');

        expect(screen.getByText(COPY.loading)).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('asks the points endpoint once', async () => {
        await renderLoaded(account(100));
        expect(callsTo(fetchMock, POINTS_ENDPOINT)).toEqual([['GET', undefined]]);
    });

    it('offers another try after a failure, and recovers', async () => {
        renderPanel([500, {}]);
        const retry = await screen.findByRole('button', { name: COPY.retry });
        expect(screen.getByText(COPY.error)).toBeInTheDocument();

        routes[POINTS_ENDPOINT] = [200, account(100)];
        await userEvent.click(retry);

        expect(await screen.findByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText(COPY.error)).not.toBeInTheDocument();
    });
});

describe('PointsPanel: progress', () => {
    it.each([
        [0, ['0%', '0%', '0%', '0%', '0%']],
        [200, ['100%', '100%', '0%', '0%', '0%']],
        [250, ['100%', '100%', '50%', '0%', '0%']],
        [500, ['100%', '100%', '100%', '100%', '100%']],
        [700, ['100%', '100%', '100%', '100%', '100%']],
    ])('fills one bar per visit with %i points', async (points, widths) => {
        expect(fills(await renderLoaded(account(points)))).toEqual(widths);
    });

    it('tells screen readers how far along it is', async () => {
        const bar = await renderLoaded(account(300));

        expect(bar).toHaveAttribute('aria-valuemin', '0');
        expect(bar).toHaveAttribute('aria-valuenow', '300');
        expect(bar).toHaveAttribute('aria-valuemax', '500');
    });

    it('keeps the bar within its range past the goal, but shows every point', async () => {
        const bar = await renderLoaded(account(1200));

        expect(bar).toHaveAttribute('aria-valuenow', '500');
        expect(screen.getByText('1,200')).toBeInTheDocument();
        expect(screen.getByText(COPY.free)).toBeInTheDocument();
    });

    it('takes the number of bars from the server rules', async () => {
        const bar = await renderLoaded(account(200, { pointsPerVisit: 200, freeVisitAt: 1000 }));
        expect(fills(bar)).toEqual(['100%', '0%', '0%', '0%', '0%']);
    });
});

describe('PointsPanel: rules', () => {
    it('states the numbers the server sends', async () => {
        await renderLoaded(account(0, { pointsPerVisit: 150, pointsPerWorkplaceVisit: 90, freeVisitAt: 600 }));

        const rules = screen.getByText(COPY.rules(150, 90, 600));
        expect(rules).toHaveTextContent('150 points for every home visit');
        expect(rules).toHaveTextContent('90 for every workplace visit');
        expect(rules).toHaveTextContent('600 points');
    });
});
