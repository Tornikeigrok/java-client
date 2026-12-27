import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { FEEDBACK_PANEL_COPY as COPY } from '../constants/feedback-constants';
import { FeedbackModal } from './feedback-modal';

export function FeedbackPanel({ user }: { user: SignInResponse }) {
  const given = user.feedbackGiven === true;

  return (
    <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
      <p className='flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px] font-medium text-[#1C1A17]'>
        {given ? COPY.given : COPY.label}
        {given && <span className='text-[13px] font-normal text-[#7A7368]'>{COPY.thanks}</span>}
      </p>
      <FeedbackModal given={given} />
    </div>
  );
}
