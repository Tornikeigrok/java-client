import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AuthRightContent } from '@/components/auth/login/auth-right-content';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LOGIN_RIGHT, REGISTER_RIGHT } from '@/components/auth/login/constants/auth-constants';

const renderPanel = () => {
    render(
        <MemoryRouter>
            <AuthRightContent />
        </MemoryRouter>
    );
};

const goToRegister = async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.newHereLink }));
    return user;
};

beforeEach(() => {
    renderPanel();
});

describe('AuthRightContent: top bar', () => {
    it('links the wordmark and "Back to site" home', () => {
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Back to site' })).toHaveAttribute('href', '/');
    });
});

describe('AuthRightContent: login (default)', () => {
    it('starts on the sign-in form', () => {
        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.getByText(LOGIN_RIGHT.body)).toBeInTheDocument();
    });

    it('has a required email field that password managers recognise', () => {
        const email = screen.getByLabelText('Email');
        expect(email).toHaveAttribute('type', 'email');
        expect(email).toHaveAttribute('autocomplete', 'email');
        expect(email).toBeRequired();
    });

    it('has a required, hidden password field for an existing password', () => {
        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('type', 'password');
        // current-password tells password managers to fill the saved one, not suggest a new one.
        expect(password).toHaveAttribute('autocomplete', 'current-password');
        expect(password).toBeRequired();
    });

    it('links to password recovery', () => {
        expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
    });

    it('has a submit button', () => {
        expect(screen.getByRole('button', { name: LOGIN_RIGHT.submit })).toHaveAttribute('type', 'submit');
    });

    it('does not show register-only fields', () => {
        expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: REGISTER_RIGHT.submit })).not.toBeInTheDocument();
    });

    it('has a show-password button that does not submit the form', () => {
        // type="button" matters: a plain <button> inside a form defaults to submit.
        expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('type', 'button');
    });
});

describe('AuthRightContent: register', () => {
    it('switches to the register form', async () => {
        await goToRegister();

        expect(screen.getByRole('heading', { level: 1, name: /^create account\.?$/i })).toBeInTheDocument();
        expect(screen.getByText(REGISTER_RIGHT.eyebrow)).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: /^sign in\.?$/i })).not.toBeInTheDocument();
    });

    it('has required name, email and password fields', async () => {
        await goToRegister();

        const name = screen.getByLabelText('Full name');
        expect(name).toHaveAttribute('autocomplete', 'name');
        expect(name).toBeRequired();

        const email = screen.getByLabelText('Email');
        expect(email).toHaveAttribute('type', 'email');
        expect(email).toBeRequired();

        const password = screen.getByLabelText('Password');
        expect(password).toHaveAttribute('type', 'password');
        expect(password).toBeRequired();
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

    it('has a submit button and no forgot-password link', async () => {
        await goToRegister();
        expect(screen.getByRole('button', { name: REGISTER_RIGHT.submit })).toHaveAttribute('type', 'submit');
        expect(screen.queryByRole('link', { name: 'Forgot password?' })).not.toBeInTheDocument();
    });

    it('switches back to sign in', async () => {
        const user = await goToRegister();

        await user.click(screen.getByRole('button', { name: REGISTER_RIGHT.haveAccountLink }));

        expect(screen.getByRole('heading', { level: 1, name: /^sign in\.?$/i })).toBeInTheDocument();
        expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument();
    });
});
