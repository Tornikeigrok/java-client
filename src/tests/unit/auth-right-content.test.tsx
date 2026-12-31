// Rendering and accessibility only; submit, validation and server-error flows live in tests/integration/auth-flow.test.tsx.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthRightContent } from '@/components/auth/auth-right-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { GOOGLE_SIGN_IN, LOGIN_RIGHT, REGISTER_RIGHT } from '@/components/auth/constants/auth-constants';
import { renderWithProviders } from '../utils/render';

const goToRegister = async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.newHereLink }));
    return user;
};

beforeEach(() => {
    renderWithProviders(<AuthRightContent />);
});

describe('AuthRightContent: top bar', () => {
    it('links the wordmark and "Back to site" home', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Back to site' })).toHaveAttribute('href', '/');
    });

    it('shows the brand name with no dot after it', () => {
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} home` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
    });
});

describe('AuthRightContent: login (default)', () => {
    it('starts on the sign-in form', () => {
        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.body)).toBeInTheDocument();
    });

    it('brings the title in like the fields, not rising from below', () => {
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toHaveClass('motion-safe:animate-item-in');
        expect(heading.innerHTML).not.toContain('animate-rise-in');
    });

    it('has an email field that password managers recognise', () => {
        const email = screen.getByLabelText('Email');
        expect(email).toHaveAttribute('type', 'email');
        expect(email).toHaveAttribute('autocomplete', 'email');
    });

    it('has a hidden password field for an existing password', () => {
        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('type', 'password');
        // current-password tells password managers to fill the saved one, not suggest a new one.
        expect(password).toHaveAttribute('autocomplete', 'current-password');
    });

    it('leaves validation to the app instead of the browser', () => {
        // Native validation would block the submit before the app's own messages can show.
        expect(screen.getByRole('button', { name: LOGIN_RIGHT.submit }).closest('form')).toHaveAttribute('novalidate');
        expect(screen.getByLabelText('Email')).not.toBeRequired();
        expect(screen.getByLabelText('Password')).not.toBeRequired();
    });

    it('starts with fields unmarked and no alert', () => {
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-describedby');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('links to password recovery', () => {
        expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
    });

    it('has an enabled submit button', () => {
        const button = screen.getByRole('button', { name: LOGIN_RIGHT.submit });
        expect(button).toHaveAttribute('type', 'submit');
        expect(button).toBeEnabled();
    });

    it('does not show register-only fields', () => {
        expect(screen.queryByLabelText('First name')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: REGISTER_RIGHT.submit })).not.toBeInTheDocument();
    });

    it('has a show-password button that does not submit the form', () => {
        // type="button" matters: a plain <button> inside a form defaults to submit.
        expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('type', 'button');
    });
});

describe('AuthRightContent: Google button', () => {
    it('is a real button that does not submit the email form', () => {
        const button = screen.getByRole('button', { name: GOOGLE_SIGN_IN.label });
        expect(button).toHaveAttribute('type', 'button');
        expect(button.closest('form')).toBeNull();
        expect(button).toBeEnabled();
    });

    it('hides the logo from screen readers', () => {
        const button = screen.getByRole('button', { name: GOOGLE_SIGN_IN.label });
        expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });

    it('shows the terms and privacy policy next to it, opening in a new tab', () => {
        expect(screen.getByText(GOOGLE_SIGN_IN.legal, { exact: false })).toBeInTheDocument();
        for (const [name, href] of [['Terms', '/terms'], ['Privacy Policy', '/privacy']]) {
            const link = screen.getByRole('link', { name });
            expect(link).toHaveAttribute('href', href);
            expect(link).toHaveAttribute('target', '_blank');
        }
    });

    it('comes before the email field, separated by a divider', () => {
        const button = screen.getByRole('button', { name: GOOGLE_SIGN_IN.label });
        const divider = screen.getByText(GOOGLE_SIGN_IN.divider);
        expect(button.compareDocumentPosition(divider)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(divider.compareDocumentPosition(screen.getByLabelText('Email'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
});

describe('AuthRightContent: register', () => {
    it('switches to the register form', async () => {
        await goToRegister();

        expect(screen.getByRole('heading', { level: 1, name: /^create account\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(REGISTER_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: /^sign in\.?$/i })).not.toBeInTheDocument();
    });

    it('has name, email and password fields', async () => {
        await goToRegister();

        expect(screen.getByLabelText('First name')).toHaveAttribute('autocomplete', 'given-name');
        expect(screen.getByLabelText('Last name')).toHaveAttribute('autocomplete', 'family-name');
        expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    });

    it('leaves validation to the app instead of the browser', async () => {
        await goToRegister();
        expect(screen.getByRole('button', { name: REGISTER_RIGHT.submit }).closest('form')).toHaveAttribute('novalidate');
    });

    it('asks password managers to suggest a new password', async () => {
        await goToRegister();
        expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'new-password');
    });

    it('links the password hint to the field for screen readers', async () => {
        await goToRegister();
        expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(REGISTER_RIGHT.passwordHint);
    });

    it('links to the terms and privacy policy', async () => {
        await goToRegister();
        expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
        expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
    });

    it.each(['Terms', 'Privacy Policy'])('opens %s in a new tab, so a half-filled form is not lost', async (name) => {
        await goToRegister();
        expect(screen.getByRole('link', { name })).toHaveAttribute('target', '_blank');
    });

    it('leaves Google to the sign-in form', async () => {
        await goToRegister();
        expect(screen.queryByRole('button', { name: GOOGLE_SIGN_IN.label })).not.toBeInTheDocument();
    });

    it('has a submit button and no forgot-password link', async () => {
        await goToRegister();
        expect(screen.getByRole('button', { name: REGISTER_RIGHT.submit })).toHaveAttribute('type', 'submit');
        expect(screen.queryByRole('link', { name: 'Forgot password?' })).not.toBeInTheDocument();
    });

    it('switches back to sign in', async () => {
        const user = await goToRegister();

        await user.click(screen.getByRole('button', { name: REGISTER_RIGHT.haveAccountLink }));

        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.queryByLabelText('First name')).not.toBeInTheDocument();
    });
});
