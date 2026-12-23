import { useEffect, useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import type { ApiError } from '@/lib/utils/api-request';
import { useSendEmailCode, useVerifyEmail, useResendVerifyCode } from '../hooks/use-email-verification';
import { 
    EMAIL_CODE_LENGTH, 
    EMAIL_CODE_LOCK_MS, 
    EMAIL_CODE_RESEND_SECONDS, 
    LOCK_KEY, 
    EMAIL_CODE_COPY as COPY,
} from '../constants/settings-constants';



function errorMessage(error: ApiError, action: 'send' | 'verify') {
  if (error.status === undefined) return COPY.errors.network;
  if (error.status === 429) return action === 'verify' ? COPY.errors.tooManyAttempts : COPY.errors.tooManyCodes;
  if (action === 'verify' && error.status === 403) return COPY.errors.invalidCode;
  return COPY.errors[action];
}

interface CodeCabinetProps {
  code: string;
  onChange: (code: string) => void;
  busy: boolean;
  invalid: boolean;
  verified: boolean;
  disabled: boolean;
}

// One cupboard per digit: the door flips up on its top hinge (so it never covers a neighbour) to show the digit inside.
function Cupboard({ digit, active, invalid, verified }: { digit?: string; active: boolean; invalid: boolean; verified: boolean }) {
  return (
    <span
      className={`relative block h-24 rounded-[6px] shadow-[inset_0_6px_14px_rgba(28,26,23,0.35)] transition-colors duration-700 [perspective:420px] sm:h-28 ${
        verified ? 'bg-[#5E6E4F]' : 'bg-[#3E4A34]'
      }`}
    >
      <span
        className={`absolute inset-0 grid place-items-center text-[34px] font-medium tracking-[-0.04em] text-[#FBFAF7] tabular-nums transition-opacity duration-300 sm:text-[40px] ${
          digit ? 'opacity-100 delay-100' : 'opacity-0'
        }`}
      >
        {digit}
      </span>
      <span
        className={`absolute inset-0 origin-top rounded-[6px] border bg-[#FBFAF7] motion-safe:transition-[transform,border-color] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] ${
          invalid ? 'border-[#B4432F]' : 'border-[#1C1A17]/10'
        } ${digit ? '[transform:rotateX(93deg)]' : active ? 'group-focus-within:[transform:rotateX(16deg)]' : ''}`}
      >
        {/* Recessed panel and knob */}
        <span className='absolute inset-[5px] rounded-[3px] border border-[#1C1A17]/8' />
        <span
          className={`absolute bottom-3 left-1/2 size-2 -translate-x-1/2 rounded-full transition-colors ${
            invalid ? 'bg-[#B4432F]' : active ? 'bg-[#1C1A17]/25 group-focus-within:bg-[#5E6E4F]' : 'bg-[#1C1A17]/25'
          }`}
        />
      </span>
    </span>
  );
}

// One real input stretched over the drawn cabinet, so paste, backspace and SMS/email autofill work natively.
function CodeCabinet({ code, onChange, busy, invalid, verified, disabled }: CodeCabinetProps) {
  return (
    <div className='group relative'>
      {!verified && (
        <input
          disabled={disabled}
          value={code}
          // No maxLength: it would cut a pasted "123 456" before the space is removed.
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, EMAIL_CODE_LENGTH))}
          // readOnly rather than disabled, so focus survives a wrong code.
          readOnly={busy}
          autoFocus
          inputMode='numeric'
          autoComplete='one-time-code'
          aria-label={COPY.inputLabel}
          aria-invalid={invalid}
          aria-describedby='email-code-status'
          className='absolute inset-0 z-10 w-full cursor-text text-[16px] opacity-0 disabled:cursor-not-allowed'
        />
      )}
      <div aria-hidden='true' className={`transition-[opacity,filter] duration-500 ${disabled ? 'opacity-50 grayscale' : ''}`}>
        <div className='grid grid-cols-6 gap-1.5 rounded-[12px] bg-[#FBFAF7] p-2 shadow-[0_18px_30px_-16px_rgba(28,26,23,0.45)] ring-1 ring-[#1C1A17]/10 transition-shadow group-focus-within:ring-2 group-focus-within:ring-[#5E6E4F]'>
          {Array.from({ length: EMAIL_CODE_LENGTH }, (_, i) => (
            <Cupboard key={i} digit={code[i]} active={i === code.length} invalid={invalid} verified={verified} />
          ))}
        </div>
        {/* Feet */}
        <div className='flex justify-between px-7'>
          <span className='h-3 w-1.5 rounded-b-sm bg-[#1C1A17]/70' />
          <span className='h-3 w-1.5 rounded-b-sm bg-[#1C1A17]/70' />
        </div>
        <div className='h-px bg-[#1C1A17]/25' />
      </div>
    </div>
  );
}

export const EmailVerificationWindow = ({ id, email, verified }: { id: number, email: string; verified: boolean }) => {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const send = useSendEmailCode();
  const verify = useVerifyEmail();
  const resendCode = useResendVerifyCode();
  const { reset: resetVerify } = verify;
  const lockKey = `${LOCK_KEY}:${id}`;
  const [lockedUntil, setLockedUntil] = useState(() => Number(sessionStorage.getItem(lockKey)));
  // Out of attempts: locked until the server's limit has run out, even if the window is closed and reopened.
  // An expired time from storage is cleared at once by the timer below.
  const disabled = lockedUntil > 0;

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!disabled) return;
    const timer = setTimeout(() => {
      setLockedUntil(0);
      resetVerify();
    }, lockedUntil - Date.now());
    return () => clearTimeout(timer);
  }, [disabled, lockedUntil, resetVerify]);

  const sendCode = () => {
    setCode('');
    verify.reset();
    send.mutate(undefined, { onSuccess: () => setCooldown(EMAIL_CODE_RESEND_SECONDS) });
  };

  const handleResend = () => {
    setCode('');
    verify.reset();
    send.reset();
    resendCode.mutate(undefined, { onSuccess: () => setCooldown(EMAIL_CODE_RESEND_SECONDS) });
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setCode('');
      if (!disabled) verify.reset();
    } else if (!disabled && !send.isSuccess && !send.isPending && !resendCode.isSuccess && !resendCode.isPending) {
      // Reopening keeps the code already in their inbox valid; a new one would replace it.
      sendCode();
    }
  };

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (verify.isError) verify.reset();
    if (next.length === EMAIL_CODE_LENGTH && next !== code) {
      verify.mutate(next, { 
        onError: (err) => {
            setCode('');
            if (err.status === 429) {
                const until = Date.now() + EMAIL_CODE_LOCK_MS;
                sessionStorage.setItem(lockKey, String(until));
                setLockedUntil(until);
            }
        },
      }
    );
    }
  };

  const sendError = resendCode.error ?? send.error;
  // Checked first: after a refresh the lock is restored from storage, but the request error is gone.
  const error = disabled
    ? COPY.errors.tooManyAttempts
    : verify.error
      ? errorMessage(verify.error, 'verify')
      : sendError && errorMessage(sendError, 'send');
  const codeResent = resendCode.isSuccess && cooldown > 0 && !error;
  const status = verify.isPending ? COPY.verifying : send.isPending || resendCode.isPending ? COPY.sending : COPY.hint;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!verified && (
        <DialogTrigger className='group/open inline-flex h-10 items-center gap-3 rounded-full bg-[#E6E7D8] pr-4 pl-3.5 text-[14px] font-semibold text-[#3E4A34] transition-colors duration-300 hover:bg-[#DADDC8] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none'>
          {/* The cabinet in miniature: its doors light up one by one on hover. */}
          <span aria-hidden='true' className='grid grid-cols-3 gap-[2px]'>
            {Array.from({ length: EMAIL_CODE_LENGTH }, (_, i) => (
              <span
                key={i}
                className='size-[6px] rounded-[1.5px] bg-[#5E6E4F]/40 transition-colors duration-200 group-hover/open:bg-[#5E6E4F] group-focus-visible/open:bg-[#5E6E4F]'
                style={{ transitionDelay: `${i * 45}ms` }}
              />
            ))}
          </span>
          {COPY.open}
        </DialogTrigger>
      )}

      <DialogContent className='max-w-[480px]! overflow-hidden rounded-[28px]! border-0! p-0! motion-safe:animate-item-in'>
        <div className='bg-[#E6E7D8] px-6 pt-6 pb-9 sm:px-8 sm:pt-7'>
          <DialogTitle className='text-[38px]! leading-[0.95] text-balance font-medium! tracking-[-0.05em]! sm:text-[46px]!'>
            {verified ? COPY.doneTitle : COPY.title}
          </DialogTitle>
          <DialogDescription className='mt-4! mb-11 text-[#2E2B26]!'>
            {verified ? COPY.doneBody : COPY.body}
            {!verified && <span className='block font-semibold break-all text-[#1C1A17]'>{email}</span>}
          </DialogDescription>
          <CodeCabinet disabled={disabled} code={code} onChange={handleCodeChange} busy={verify.isPending} invalid={verify.isError} verified={verified} />
        </div>

        <div className='flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5 text-[14px] sm:px-8'>
          {verified ? (
            <DialogClose
              autoFocus
              className='h-12 w-full rounded-full bg-[#1C1A17] text-[15px] font-medium text-[#FBFAF7] transition-colors hover:bg-[#2E2B26] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none'
            >
              {COPY.done}
            </DialogClose>
          ) : (
            <>
              <div id='email-code-status' className='min-w-0 flex-1 basis-48'>
                {error ? (
                  <p role='alert' className='text-[#B4432F]'>{error}</p>
                ) : (
                  <p role='status' className='text-[#6B655B]'>{status}</p>
                )}
              </div>
              <button
                type='button'
                onClick={handleResend}
                hidden={disabled}
                disabled={cooldown > 0 || send.isPending || resendCode.isPending || verify.isPending}
                className='shrink-0 font-medium text-[#1C1A17] tabular-nums underline decoration-[#1C1A17]/30 underline-offset-4 transition-colors hover:decoration-[#1C1A17] disabled:cursor-not-allowed disabled:text-[#6B655B] disabled:no-underline'
              >
                {cooldown > 0 ? `${COPY.resendIn} ${cooldown}s` : COPY.resend}
              </button>
              {codeResent && <p role='status' className='basis-full text-right text-[#5E6E4F]'>{COPY.codeResent}</p>}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
