import { useState } from 'react';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { useAuthForm } from '@/components/auth/hooks/use-auth-form';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { feedbackValidation } from '@/lib/utils/input-validation';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { FEEDBACK_COPY as COPY, FEEDBACK_ERROR, FEEDBACK_PANEL_COPY, MAX_FEEDBACK_LENGTH, STAR_RATINGS } from '../constants/feedback-constants';
import { useSendFeedback } from '../hooks/use-send-feedback';

function FeedbackForm() {
  const { mutate, isPending, error } = useSendFeedback();
  const { register, errors, onSubmit } = useAuthForm(feedbackValidation, ({ feedback, stars }) => {
    if (!isPending) mutate({ feedback, stars: Number(stars) });
  });
  const failed = !!error && error.status !== 409 && !isPending;

  return (
    <>
      <div className='bg-[#E6E7D8] px-6 pt-6 pb-7 sm:px-8 sm:pt-7'>
        <DialogTitle className='text-[32px]! leading-[0.98] text-balance font-medium! tracking-[-0.045em]! sm:text-[40px]!'>
          {COPY.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#4E5D41]'>{COPY.accent}</em>
        </DialogTitle>
        <DialogDescription className='mt-3! text-[#2E2B26]!'>{COPY.body}</DialogDescription>
      </div>

      <form noValidate onSubmit={onSubmit} className='px-6 pt-6 pb-6 sm:px-8 sm:pb-8'>
        <fieldset aria-describedby={errors.stars && 'feedback-stars-error'}>
          <legend className='text-[14px] text-[#5F594F]'>{COPY.rating}</legend>
          <div className='mt-1 -ml-2 flex'>
            {STAR_RATINGS.map(({ value, label }) => (
              <label
                key={value}
                className='relative grid size-11 cursor-pointer place-items-center rounded-xl text-[#7A7368] transition-colors duration-200 hover:text-[#5E6E4F] has-checked:text-[#5E6E4F] has-focus-visible:ring-2 has-focus-visible:ring-[#5E6E4F] has-[~label:hover]:text-[#5E6E4F] has-[~label_:checked]:text-[#5E6E4F] has-checked:[&_path]:fill-current has-[~label_:checked]:[&_path]:fill-current'
              >
                <input type='radio' value={value} {...register('stars')} className='sr-only' />
                <span className='sr-only'>{label}</span>
                <svg viewBox='0 0 24 24' className='size-7' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' aria-hidden='true'>
                  <path d='m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z' />
                </svg>
              </label>
            ))}
          </div>
          <FieldError id='feedback-stars-error' message={errors.stars?.message} />
        </fieldset>

        <div className='mt-5 space-y-2'>
          <label htmlFor='feedback-message' className='block text-[14px] text-[#5F594F]'>{COPY.message}</label>
          <textarea
            {...register('feedback')}
            {...errorProps('feedback-message-error', errors.feedback?.message)}
            id='feedback-message'
            rows={4}
            maxLength={MAX_FEEDBACK_LENGTH}
            aria-required='true'
            placeholder={COPY.placeholder}
            className='block max-h-60 min-h-28 w-full resize-none rounded-xl border border-[#1C1A17]/20 bg-[#FDFCFA] px-4 py-3 text-[16px] leading-relaxed text-[#1C1A17] outline-none transition-[border-color,box-shadow] field-sizing-content placeholder:text-[#7A7368] hover:border-[#1C1A17]/40 focus:border-[#5E6E4F] focus:ring-3 focus:ring-[#5E6E4F]/20 aria-invalid:border-[#B4432F] aria-invalid:focus:ring-[#B4432F]/12'
          />
          <FieldError id='feedback-message-error' message={errors.feedback?.message} />
        </div>

        {failed && <div className='mt-4'><FormAlert message={FEEDBACK_ERROR} /></div>}
        <button
          type='submit'
          aria-disabled={isPending}
          aria-busy={isPending}
          className='group mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1C1A17] px-6 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] aria-disabled:cursor-wait sm:w-fit'
        >
          {isPending ? COPY.sending : COPY.submit}
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        </button>
      </form>
    </>
  );
}

export function FeedbackModal({ given }: { given: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open && !given} onOpenChange={setOpen}>
      {!given && (
        <DialogTrigger className='inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full bg-[#E6E7D8] px-4 text-[14px] font-semibold text-[#3E4A34] transition-colors duration-300 hover:bg-[#DADDC8] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none'>
          {FEEDBACK_PANEL_COPY.open}
        </DialogTrigger>
      )}
      <DialogContent className='max-h-[calc(100dvh-2rem)] max-w-[480px]! overflow-y-auto overscroll-contain rounded-[28px]! border-0! p-0!'>
        <FeedbackForm />
      </DialogContent>
    </Dialog>
  );
}
