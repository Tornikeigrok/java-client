import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { SIGNIN_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { EMAIL_CODE_RESEND_SECONDS } from '@/components/settings/constants/settings-constants';
import { forgotPasswordValidation, resetPasswordValidation } from '@/lib/utils/input-validation';
import {
  FORGOT_PASSWORD_DONE as DONE,
  FORGOT_PASSWORD_REQUEST as REQUEST,
  FORGOT_PASSWORD_RESET as RESET,
  REGISTER_RIGHT,
} from '../constants/auth-constants';
import { useAuthForm } from '../hooks/use-auth-form';
import { useForgotPassword, useResetPassword } from '../hooks/use-password-reset';
import { FIELD, INPUT, LABEL, SWITCH_LINK, enter, errorProps, resetErrorMessage } from '../utils/auth-form-utils';
import { FieldError, FormAlert, FormHeading, PasswordInput, SubmitButton } from './auth-form-parts';

export function RequestCodeForm({ onSent }: { onSent: (email: string) => void }) {
  const { mutate, isPending, error } = useForgotPassword();
  const { register, onSubmit, errors } = useAuthForm(forgotPasswordValidation, (data) =>
    mutate(data, { onSuccess: () => onSent(data.email) }),
  );

  return (
    <>
      <FormHeading {...REQUEST.heading} />

      <form noValidate onSubmit={onSubmit} className='mt-10 flex flex-col gap-5'>
        <div className={FIELD} style={enter(3)}>
          <label htmlFor='forgot-email' className={LABEL}>Email</label>
          <input
            {...register('email')}
            {...errorProps('forgot-email-error', errors.email?.message)}
            id='forgot-email'
            type='email'
            autoComplete='email'
            placeholder='you@example.com'
            className={INPUT}
          />
          <FieldError id='forgot-email-error' message={errors.email?.message} />
        </div>

        <FormAlert message={error && resetErrorMessage(error, 'send')} />
        <SubmitButton label={REQUEST.submit} pendingLabel={REQUEST.submitting} pending={isPending} step={4} />
      </form>

      <p className='mt-6 border-t border-[#1C1A17]/10 pt-6 text-center text-[14px] text-[#7A7368] motion-safe:animate-item-in' style={enter(5)}>
        {REQUEST.remembered}{' '}
        <Link to={SIGNIN_ROUTE} className={SWITCH_LINK}>{REQUEST.signIn}</Link>
      </p>
    </>
  );
}

interface ResetPasswordFormProps {
  email: string;
  onDone: () => void;
  onChangeEmail: () => void;
}

export function ResetPasswordForm({ email, onDone, onChangeEmail }: ResetPasswordFormProps) {
  // Starts running: a code was sent just before this step opened.
  const [cooldown, setCooldown] = useState(EMAIL_CODE_RESEND_SECONDS);
  const resend = useForgotPassword();
  const reset = useResetPassword();
  const { register, onSubmit, errors } = useAuthForm(resetPasswordValidation, ({ code, password }) => {
    resend.reset();
    reset.mutate({ email, code: code.replace(/\s/g, ''), password }, { onSuccess: onDone });
  });

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = () => {
    reset.reset();
    resend.mutate({ email }, { onSuccess: () => setCooldown(EMAIL_CODE_RESEND_SECONDS) });
  };

  const alert = reset.error
    ? resetErrorMessage(reset.error, 'reset')
    : resend.error && resetErrorMessage(resend.error, 'send');

  return (
    <>
      <FormHeading {...RESET.heading} body={RESET.body(email)} compact />

      <form noValidate onSubmit={onSubmit} className='mt-8 flex flex-col gap-5'>
        {/* Tells password managers which account the new password belongs to. */}
        <input type='email' autoComplete='username' value={email} readOnly hidden />

        <div className={FIELD} style={enter(3)}>
          <label htmlFor='reset-code' className={LABEL}>{RESET.codeLabel}</label>
          <input
            {...register('code')}
            {...errorProps('reset-code-error', errors.code?.message)}
            id='reset-code'
            type='text'
            inputMode='numeric'
            autoComplete='one-time-code'
            autoFocus
            placeholder='123456'
            className={`${INPUT} tracking-[0.2em] tabular-nums`}
          />
          <FieldError id='reset-code-error' message={errors.code?.message} />
        </div>

        <div className={FIELD} style={enter(4)}>
          <div className='flex items-baseline justify-between'>
            <label htmlFor='reset-password' className={LABEL}>{RESET.passwordLabel}</label>
            <span id='reset-password-hint' className='text-[13px] text-[#7A7368]'>{REGISTER_RIGHT.passwordHint}</span>
          </div>
          <PasswordInput {...register('password')} error={errors.password?.message} id='reset-password' autoComplete='new-password' describedBy='reset-password-hint' />
          <FieldError id='reset-password-error' message={errors.password?.message} />
        </div>

        <FormAlert message={alert} />
        <SubmitButton label={RESET.submit} pendingLabel={RESET.submitting} pending={reset.isPending} step={5} />
      </form>

      <div className='mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#1C1A17]/10 pt-6 text-[14px] motion-safe:animate-item-in' style={enter(6)}>
        <button
          type='button'
          onClick={handleResend}
          disabled={cooldown > 0 || resend.isPending || reset.isPending}
          className={`${SWITCH_LINK} tabular-nums disabled:cursor-not-allowed disabled:text-[#6B655B] disabled:no-underline`}
        >
          {resend.isPending ? RESET.resending : cooldown > 0 ? `${RESET.resendIn} ${cooldown}s` : RESET.resend}
        </button>
        <button type='button' onClick={onChangeEmail} disabled={reset.isPending} className={SWITCH_LINK}>
          {RESET.changeEmail}
        </button>
        {/* Always mounted, so screen readers announce the text when it appears. */}
        <p role='status' className='basis-full text-[#5E6E4F]'>{resend.isSuccess && RESET.resent}</p>
      </div>
    </>
  );
}

// The focused submit button is gone by now, so move focus on instead of dropping it.
const focusOnMount = (el: HTMLAnchorElement | null) => el?.focus();

export function ResetDone() {
  return (
    <>
      <FormHeading {...DONE.heading} />
      <Link
        ref={focusOnMount}
        to={SIGNIN_ROUTE}
        replace
        className='mt-10 inline-flex h-14 w-full items-center justify-center rounded-full bg-[#1C1A17] text-[16px] font-medium text-[#FBFAF7] transition-colors duration-300 hover:bg-[#2E2B26] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none motion-safe:animate-item-in'
        style={enter(3)}
      >
        {DONE.signIn}
      </Link>
    </>
  );
}
