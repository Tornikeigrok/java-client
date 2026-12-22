import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { VERIFICATION_COPY } from '../constants/settings-constants';
import { EmailVerificationWindow } from './email-verification-window';

export function VerificationPanel({ user: { id, email, verified } }: { user: SignInResponse }) {
  return (
    // Same layout as the session row: status, quiet detail, action on the right.
    <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
      <div className='flex flex-wrap items-baseline gap-x-2 gap-y-1'>
        <span className='inline-flex items-baseline gap-2.5 text-[15px] font-medium text-[#1C1A17]'>
          <span aria-hidden='true' className={`size-1.5 -translate-y-0.5 rounded-full ${verified ? 'bg-[#5E6E4F]' : 'bg-[#C9963F]'}`} />
          {verified ? VERIFICATION_COPY.verified : VERIFICATION_COPY.pending}
        </span>
        <p className='text-[13px] text-[#7A7368]'>{verified ? VERIFICATION_COPY.verifiedBody : VERIFICATION_COPY.pendingBody}</p>
      </div>
      {/* Stays mounted once verified, so the open window can show its success state. */}
      <EmailVerificationWindow id={id} email={email} verified={verified} />
    </div>
  );
}
