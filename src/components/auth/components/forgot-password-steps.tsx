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
import { SWITCH_LINK, SWITCH_ROW, enter, resetErrorMessage } from '../utils/auth-form-utils';
import { EmailInput, Field, FormAlert, FormHeading, PasswordInput, SubmitButton, TextInput } from './auth-form-parts';

export function RequestCodeForm({ onSent }: { onSent: (email: string) => void }) {
  const { mutate, isPending, error } = useForgotPassword();
  const { register, onSubmit, errors } = useAuthForm(forgotPasswordValidation, (data) =>
    mutate(data, { onSuccess: () => onSent(data.email) }),
  );

  return (
    <>
      <FormHeading {...REQUEST.heading} compact />

      <form noValidate onSubmit={onSubmit} className='mt-10 flex flex-col gap-6 short:mt-7'>
        <Field id='forgot-email' label='Email' error={errors.email?.message} step={4}>
          <EmailInput {...register('email')} id='forgot-email' error={errors.email?.message} />
        </Field>

        <FormAlert message={error && resetErrorMessage(error, 'send')} />
        <SubmitButton label={REQUEST.submit} pendingLabel={REQUEST.submitting} pending={isPending} step={5} />
      </form>

      <p className={SWITCH_ROW} style={enter(6)}>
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

      <form noValidate onSubmit={onSubmit} className='mt-10 flex flex-col gap-7 short:mt-6 short:gap-5'>
        {/* Tells password managers which account the new password belongs to. */}
        <input type='email' autoComplete='username' value={email} readOnly hidden />

        <Field id='reset-code' label={RESET.codeLabel} error={errors.code?.message} step={4}>
          <TextInput
            {...register('code')}
            id='reset-code'
            error={errors.code?.message}
            inputMode='numeric'
            autoComplete='one-time-code'
            autoFocus
            placeholder='123456'
            className='tracking-[0.2em]! tabular-nums'
          />
        </Field>
        <Field id='reset-password' label={RESET.passwordLabel} hint={REGISTER_RIGHT.passwordHint} error={errors.password?.message} step={5}>
          <PasswordInput {...register('password')} id='reset-password' error={errors.password?.message} autoComplete='new-password' describedBy='reset-password-hint' />
        </Field>

        <FormAlert message={alert} />
        <SubmitButton label={RESET.submit} pendingLabel={RESET.submitting} pending={reset.isPending} step={6} />
      </form>

      <div className={SWITCH_ROW} style={enter(7)}>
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
      <FormHeading {...DONE.heading} compact />
      <Link
        ref={focusOnMount}
        to={SIGNIN_ROUTE}
        replace
        className='mt-10 inline-flex h-14 w-full items-center justify-center rounded-xl bg-[#1C1A17] text-[16px] font-medium text-[#FBFAF7] transition-colors duration-300 hover:bg-[#2E2B26] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none motion-safe:animate-item-in'
        style={enter(4)}
      >
        {DONE.signIn}
      </Link>
    </>
  );
}
