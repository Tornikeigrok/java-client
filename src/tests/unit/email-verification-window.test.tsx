import { StrictMode } from 'react';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ME_QUERY_KEY, useMe } from '@/components/auth/hooks/use-login';
import { EmailVerificationWindow } from '@/components/settings/components/email-verification-window';
import {
    EMAIL_CODE_COPY as COPY,
    EMAIL_CODE_LOCK_MS,
    EMAIL_CODE_RESEND_SECONDS,
    LOCK_KEY,
    SEND_CODE_ENDPOINT,
    VERIFY_EMAIL_RESEND_ENDPOINT,
    VERIFY_EMAIL_ENDPOINT,
} from '@/components/settings/constants/settings-constants';
import { createTestClient, renderWithProviders } from '../utils/render';
import { callsTo, fakeResponse, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

const pendingUser = { ...testUser, verified: false };
const lockKey = `${LOCK_KEY}:${pendingUser.id}`;

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

// Feeds the window from the cached user, as Settings does, so a successful verify comes back as a prop.
function Harness() {
    const { data: user } = useMe();
    return user ? <EmailVerificationWindow id={user.id} email={user.email} verified={user.verified} /> : null;
}

const renderWindow = ({ user = pendingUser, strict = false } = {}) => {
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(strict ? <StrictMode><Harness /></StrictMode> : <Harness />, { client });
};

const trigger = () => screen.getByRole('button', { name: COPY.open });
const codeInput = () => screen.getByLabelText(COPY.inputLabel);
const resendButton = () => screen.getByRole('button', { name: COPY.resend });
const sends = () => callsTo(fetchMock, SEND_CODE_ENDPOINT);
const resends = () => callsTo(fetchMock, VERIFY_EMAIL_RESEND_ENDPOINT);
const verifies = () => callsTo(fetchMock, VERIFY_EMAIL_ENDPOINT);
// The digits drawn in the cupboards.
const drawnDigits = () => within(screen.getByRole('dialog')).queryAllByText(/^\d$/).map((el) => el.textContent).join('');

// Opens the window and waits until the code has been sent.
const openWindow = async () => {
    await userEvent.click(trigger());
    await screen.findByText(COPY.hint);
};

beforeEach(() => {
    routes = { [SEND_CODE_ENDPOINT]: [200], [VERIFY_EMAIL_RESEND_ENDPOINT]: [200], [VERIFY_EMAIL_ENDPOINT]: [200] };
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('EmailVerificationWindow: opening', () => {
    it('sends nothing until the user asks', () => {
        renderWindow();

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(sends()).toHaveLength(0);
    });

    it('offers nothing to a verified user', () => {
        renderWindow({ user: testUser });
        expect(screen.queryByRole('button', { name: COPY.open })).not.toBeInTheDocument();
    });

    it('opens with a title, the address the code went to, and the input focused', async () => {
        renderWindow();
        await openWindow();

        const dialog = screen.getByRole('dialog', { name: COPY.title });
        expect(dialog).toHaveAccessibleDescription(expect.stringContaining(pendingUser.email));
        expect(codeInput()).toHaveFocus();
    });

    // Sending from an effect instead of the click would email two codes under StrictMode, killing the first.
    it('sends exactly one code, also under StrictMode', async () => {
        renderWindow({ strict: true });
        await openWindow();
        expect(sends()).toEqual([['POST', undefined]]);
    });

    it('says it is sending, and blocks another send meanwhile', async () => {
        routes[SEND_CODE_ENDPOINT] = 'never';
        renderWindow();
        await userEvent.click(trigger());

        expect(await screen.findByText(COPY.sending)).toBeInTheDocument();
        expect(resendButton()).toBeDisabled();
    });
});

describe('EmailVerificationWindow: entering a code', () => {
    it('is set up for number pads and one-time-code autofill', async () => {
        renderWindow();
        await openWindow();

        expect(codeInput()).toHaveAttribute('inputmode', 'numeric');
        expect(codeInput()).toHaveAttribute('autocomplete', 'one-time-code');
        // A maxlength would cut a pasted "123 456" short before the space is stripped.
        expect(codeInput()).not.toHaveAttribute('maxlength');
    });

    it('draws each digit as it is typed and ignores everything else', async () => {
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '0a-4 2');

        expect(codeInput()).toHaveValue('042');
        expect(drawnDigits()).toBe('042');
    });

    it('removes the last digit on backspace', async () => {
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '042{Backspace}');

        expect(drawnDigits()).toBe('04');
    });

    it('waits for the sixth digit, then submits once', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = 'never';
        renderWindow();
        await openWindow();

        await userEvent.type(codeInput(), '01234');
        expect(verifies()).toHaveLength(0);

        await userEvent.type(codeInput(), '5');
        await waitFor(() => expect(verifies()).toEqual([['POST', { code: '012345' }]]));
    });

    it.each([
        ['with a space', '012 345', '012345'],
        ['with a dash', '012-345', '012345'],
        ['inside a sentence', 'Your code: 012345.', '012345'],
        ['with extra digits', '0123456789', '012345'],
    ])('accepts a code pasted %s', async (_, pasted, code) => {
        routes[VERIFY_EMAIL_ENDPOINT] = 'never';
        renderWindow();
        await openWindow();
        await userEvent.click(codeInput());
        await userEvent.paste(pasted);

        await waitFor(() => expect(verifies()).toEqual([['POST', { code }]]));
    });

    it('freezes the code while it is being checked, without losing focus', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = 'never';
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '012345');
        expect(await screen.findByText(COPY.verifying)).toBeInTheDocument();

        await userEvent.type(codeInput(), '{Backspace}9');

        expect(codeInput()).toHaveValue('012345');
        expect(codeInput()).toHaveFocus();
        expect(verifies()).toHaveLength(1);
    });
});

describe('EmailVerificationWindow: success', () => {
    it('confirms, moves focus to Done, and leaves nothing to verify after closing', async () => {
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '012345');

        expect(await screen.findByRole('dialog', { name: COPY.doneTitle })).toHaveAccessibleDescription(COPY.doneBody);
        expect(screen.queryByLabelText(COPY.inputLabel)).not.toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(drawnDigits()).toBe('012345');
        const done = screen.getByRole('button', { name: COPY.done });
        expect(done).toHaveFocus();

        await userEvent.click(done);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: COPY.open })).not.toBeInTheDocument();
    });

    it('still verifies the user when the window is closed before the reply', async () => {
        const { client } = renderWindow();
        await openWindow();
        let reply!: (response: ReturnType<typeof fakeResponse>) => void;
        fetchMock.mockReturnValueOnce(new Promise((resolve) => { reply = resolve; }));
        await userEvent.type(codeInput(), '012345');
        await userEvent.keyboard('{Escape}');

        reply(fakeResponse(200));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toMatchObject({ verified: true }));
        await waitFor(() => expect(screen.queryByRole('button', { name: COPY.open })).not.toBeInTheDocument());
    });
});

describe('EmailVerificationWindow: a refused code', () => {
    it.each([
        ['a wrong or expired code', [403, { message: 'Error while getting code from redis' }], COPY.errors.invalidCode],
        ['a server failure', [500, { message: 'NullPointerException' }], COPY.errors.verify],
        ['an ended session', [401], COPY.errors.verify],
        ['an unreachable server', undefined, COPY.errors.network],
    ] as [string, Reply | undefined, string][])('explains %s and clears the boxes', async (_, reply, message) => {
        if (reply) routes[VERIFY_EMAIL_ENDPOINT] = reply;
        else delete routes[VERIFY_EMAIL_ENDPOINT];
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '111111');

        // Exact text: raw server messages must not reach the user.
        expect((await screen.findByRole('alert')).textContent).toBe(message);
        expect(codeInput()).toHaveValue('');
        expect(drawnDigits()).toBe('');
        expect(codeInput()).toHaveAttribute('aria-invalid', 'true');
        expect(codeInput()).toHaveAccessibleDescription(message);
    });

    it('does not lock the input: only a 429 does', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [403];
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '111111');
        await screen.findByRole('alert');

        expect(codeInput()).toBeEnabled();
        expect(sessionStorage).toHaveLength(0);
    });

    it('drops the error on the next digit and accepts the right code', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [403];
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '111111');
        await screen.findByRole('alert');

        routes[VERIFY_EMAIL_ENDPOINT] = [200];
        await userEvent.type(codeInput(), '0');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(codeInput()).toHaveAttribute('aria-invalid', 'false');

        await userEvent.type(codeInput(), '12345');
        expect(await screen.findByRole('dialog', { name: COPY.doneTitle })).toBeInTheDocument();
        expect(verifies().map(([, body]) => body.code)).toEqual(['111111', '012345']);
    });

    it('can submit the same code again, e.g. after a dropped connection', async () => {
        delete routes[VERIFY_EMAIL_ENDPOINT];
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '012345');
        await screen.findByRole('alert');

        routes[VERIFY_EMAIL_ENDPOINT] = [200];
        await userEvent.type(codeInput(), '012345');

        expect(await screen.findByRole('dialog', { name: COPY.doneTitle })).toBeInTheDocument();
    });
});

describe('EmailVerificationWindow: a code that could not be sent', () => {
    it.each([
        ['a server failure', [500, { message: 'SMTP timeout' }], COPY.errors.send],
        ['too many requested codes', [429], COPY.errors.tooManyCodes],
        ['an unreachable server', undefined, COPY.errors.network],
    ] as [string, Reply | undefined, string][])('explains %s and lets the user retry at once', async (_, reply, message) => {
        if (reply) routes[SEND_CODE_ENDPOINT] = reply;
        else delete routes[SEND_CODE_ENDPOINT];
        renderWindow();
        await userEvent.click(trigger());

        expect((await screen.findByRole('alert')).textContent).toBe(message);
        expect(resendButton()).toBeEnabled();
    });

    // The last code emailed is still valid when only the send limit is hit.
    it('keeps the input usable after a 429 on sending', async () => {
        routes[SEND_CODE_ENDPOINT] = [429];
        renderWindow();
        await userEvent.click(trigger());
        await screen.findByRole('alert');
        expect(sessionStorage).toHaveLength(0);

        await userEvent.type(codeInput(), '012345');

        expect(await screen.findByRole('dialog', { name: COPY.doneTitle })).toBeInTheDocument();
    });

    it('tries again when reopened', async () => {
        routes[SEND_CODE_ENDPOINT] = [500];
        renderWindow();
        await userEvent.click(trigger());
        await screen.findByRole('alert');
        await userEvent.keyboard('{Escape}');

        routes[SEND_CODE_ENDPOINT] = [200];
        await openWindow();

        expect(sends()).toHaveLength(2);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});

describe('EmailVerificationWindow: closing and reopening', () => {
    it.each([
        ['Escape', () => userEvent.keyboard('{Escape}')],
        ['the close button', () => userEvent.click(screen.getByRole('button', { name: 'Close' }))],
    ])('closes with %s and gives focus back to the button', async (_, close) => {
        renderWindow();
        await openWindow();
        await close();

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        await waitFor(() => expect(trigger()).toHaveFocus());
    });

    // A second send would replace the code already in the inbox.
    it('does not send another code', async () => {
        renderWindow();
        await openWindow();
        await userEvent.keyboard('{Escape}');
        await userEvent.click(trigger());

        expect(sends()).toHaveLength(1);
    });

    it('starts empty, without an old code or error', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [403];
        renderWindow();
        await openWindow();
        await userEvent.type(codeInput(), '111111');
        await screen.findByRole('alert');
        await userEvent.type(codeInput(), '22');
        await userEvent.keyboard('{Escape}');
        await userEvent.click(trigger());

        expect(codeInput()).toHaveValue('');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});

describe('EmailVerificationWindow: too many attempts', () => {
    const hitLimit = async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [429, { message: 'Too many requests' }];
        await userEvent.type(codeInput(), '111111');
        await screen.findByText(COPY.errors.tooManyAttempts);
    };

    it('locks the input, explains why, and hides the resend that would not help', async () => {
        renderWindow();
        await openWindow();
        await hitLimit();

        expect(codeInput()).toBeDisabled();
        expect(codeInput()).toHaveValue('');
        expect(screen.getByRole('alert')).toHaveTextContent(COPY.errors.tooManyAttempts);
        expect(screen.queryByRole('button', { name: new RegExp(`${COPY.resend}|${COPY.resendIn}`) })).not.toBeInTheDocument();
    });

    it('stays locked when closed and reopened, and sends nothing', async () => {
        renderWindow();
        await openWindow();
        await hitLimit();
        await userEvent.keyboard('{Escape}');
        await userEvent.click(trigger());

        expect(codeInput()).toBeDisabled();
        expect(screen.getByRole('alert')).toHaveTextContent(COPY.errors.tooManyAttempts);
        expect(sends()).toHaveLength(1);
    });

    it('restores the lock and its message after a refresh, without emailing a code', async () => {
        sessionStorage.setItem(lockKey, String(Date.now() + 60_000));
        renderWindow();
        await userEvent.click(trigger());

        expect(codeInput()).toBeDisabled();
        expect(screen.getByRole('alert')).toHaveTextContent(COPY.errors.tooManyAttempts);
        expect(sends()).toHaveLength(0);
    });

    it.each([
        ['another account', `${LOCK_KEY}:${pendingUser.id + 1}`, () => String(Date.now() + 60_000)],
        ['an unreadable stored value', lockKey, () => 'not-a-time'],
    ])('is not locked by %s', async (_, key, value) => {
        sessionStorage.setItem(key, value());
        renderWindow();
        await openWindow();

        expect(codeInput()).toBeEnabled();
        expect(sends()).toHaveLength(1);
    });

    it('promises the same wait as the lock really lasts', () => {
        expect(COPY.errors.tooManyAttempts).toContain(`${EMAIL_CODE_LOCK_MS / 60_000} minutes`);
    });
});

// Clock-driven behavior. fireEvent and explicit ticks only: userEvent and findBy* wait on timers that are frozen here.
describe('EmailVerificationWindow: timers', () => {
    const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
    // Lets a mocked request resolve and React Query notify.
    const settle = async () => { for (let i = 0; i < 3; i++) await advance(1); };
    // The countdown sets its next timer after each render, so it has to be stepped a second at a time.
    const tickSeconds = async (seconds: number) => { for (let i = 0; i < seconds; i++) await advance(1000); };

    const open = async () => {
        await settle();
        fireEvent.click(trigger());
        await settle();
    };
    const enterCode = async (code: string) => {
        fireEvent.change(codeInput(), { target: { value: code } });
        await settle();
    };
    const countdown = (seconds: number) => screen.queryByRole('button', { name: `${COPY.resendIn} ${seconds}s` });

    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    it('counts down before allowing another code', async () => {
        renderWindow();
        await open();
        expect(countdown(EMAIL_CODE_RESEND_SECONDS)).toBeDisabled();

        await tickSeconds(1);
        expect(countdown(EMAIL_CODE_RESEND_SECONDS - 1)).toBeDisabled();

        await tickSeconds(EMAIL_CODE_RESEND_SECONDS - 2);
        expect(countdown(1)).toBeDisabled();

        await tickSeconds(1);
        expect(resendButton()).toBeEnabled();
    });

    it('sends a new code, clears the old digits and restarts the countdown', async () => {
        renderWindow();
        await open();
        await enterCode('123');
        await tickSeconds(EMAIL_CODE_RESEND_SECONDS);

        fireEvent.click(resendButton());
        await settle();

        expect(sends()).toHaveLength(1);
        expect(resends()).toHaveLength(1);
        expect(screen.getByText(COPY.codeResent)).toBeInTheDocument();
        expect(codeInput()).toHaveValue('');
        expect(countdown(EMAIL_CODE_RESEND_SECONDS)).toBeDisabled();
    });

    it('does not start a countdown when the resend fails', async () => {
        renderWindow();
        await open();
        await tickSeconds(EMAIL_CODE_RESEND_SECONDS);

        routes[VERIFY_EMAIL_RESEND_ENDPOINT] = [500];
        fireEvent.click(resendButton());
        await settle();

        expect(screen.getByRole('alert')).toHaveTextContent(COPY.errors.send);
        expect(resendButton()).toBeEnabled();
    });

    it('keeps counting while closed, so reopening is no way around it', async () => {
        renderWindow();
        await open();
        fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
        await tickSeconds(10);
        fireEvent.click(trigger());
        await settle();

        expect(countdown(EMAIL_CODE_RESEND_SECONDS - 10)).toBeDisabled();
    });

    it('stores when the lock ends, once: the running countdown must not push it back', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [429];
        renderWindow();
        await open();
        const before = Date.now();
        await enterCode('111111');

        const stored = Number(sessionStorage.getItem(lockKey));
        expect(stored).toBeGreaterThanOrEqual(before + EMAIL_CODE_LOCK_MS);
        expect(stored).toBeLessThanOrEqual(Date.now() + EMAIL_CODE_LOCK_MS);

        await tickSeconds(10);
        expect(Number(sessionStorage.getItem(lockKey))).toBe(stored);
    });

    it('unlocks when the wait is over, not before, and works again', async () => {
        routes[VERIFY_EMAIL_ENDPOINT] = [429];
        renderWindow();
        await open();
        await enterCode('111111');

        await advance(EMAIL_CODE_LOCK_MS - 1000);
        expect(codeInput()).toBeDisabled();

        await advance(1000);
        await settle();
        expect(codeInput()).toBeEnabled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        routes[VERIFY_EMAIL_ENDPOINT] = [200];
        await enterCode('012345');
        expect(screen.getByRole('dialog', { name: COPY.doneTitle })).toBeInTheDocument();
    });

    it('waits only the time that is left after a refresh, not the full window again', async () => {
        sessionStorage.setItem(lockKey, String(Date.now() + 5000));
        renderWindow();
        await open();

        await advance(4000);
        expect(codeInput()).toBeDisabled();

        await advance(1000);
        expect(codeInput()).toBeEnabled();
    });

    it('ignores a lock that ended while the page was closed', async () => {
        sessionStorage.setItem(lockKey, String(Date.now() - 1000));
        renderWindow();
        await open();

        expect(codeInput()).toBeEnabled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(sends()).toHaveLength(1);
    });
});
