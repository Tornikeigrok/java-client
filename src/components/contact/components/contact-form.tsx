import { useState } from 'react';
import { flushSync } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import type { ApiError } from '@/lib/utils/api-request';
import { contactValidation, type ContactValidationType } from '@/lib/utils/input-validation';
import { CONTACT_COPY as COPY, CONTACT_ERRORS, MAX_CONTACT_MESSAGE_LENGTH } from '../constants/contact-constants';
import { useSendMessage } from '../hooks/use-send-message';
import { EnvelopeFront } from './envelope-front';
import { MessageSent } from './message-sent';

const LINE = 'flex min-h-14 items-center gap-4 border-b border-[#1C1A17]/12 text-[16px] transition-colors duration-300';
const LINE_LABEL = 'w-11 shrink-0 text-[14px] text-[#6F685D]';

const sendProblem = ({ status }: ApiError) =>
  status === undefined ? CONTACT_ERRORS.network : status === 429 ? CONTACT_ERRORS.tooMany : CONTACT_ERRORS.generic;

export function ContactForm({ email, about }: { email: string; about?: string }) {
  const [sent, setSent] = useState<ContactValidationType | null>(null);
  const { mutate, isPending, error } = useSendMessage();
  const { register, handleSubmit, setValue, setFocus, formState: { errors } } = useForm<ContactValidationType>({
    resolver: zodResolver(contactValidation),
    defaultValues: { from: email, message: '' },
  });

  const send = (body: ContactValidationType) => {
    if (isPending) return;
    mutate({ ...body, message: about ? `${about}\n\n${body.message}` : body.message }, { onSuccess: () => setSent(body) });
  };

  const writeAgain = () => {
    setValue('message', '');
    flushSync(() => setSent(null));
    setFocus('message');
  };

  return (
    <div className='grid grid-cols-1 *:col-start-1 *:row-start-1'>
      <form
        noValidate
        onSubmit={handleSubmit(send)}
        inert={!!sent}
        className={`relative isolate transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${sent ? 'scale-75 opacity-0' : ''}`}
      >
        <div aria-hidden='true' className='absolute inset-x-0 bottom-0 -z-10 h-44 rounded-t-lg rounded-b-3xl bg-[#BCC4AA]' />

        <div className='mx-3 rounded-t-2xl bg-white px-5 pt-3 pb-28 shadow-[0_0_0_1px_rgba(28,26,23,0.07),0_-8px_40px_-12px_rgba(28,26,23,0.14)] sm:mx-7 sm:px-9 sm:pt-5'>
          <p className={LINE}>
            <span className={LINE_LABEL}>{COPY.to}</span>
            <span className='font-serif text-[22px] tracking-[-0.01em]'>{BRAND_NAME}</span>
          </p>

          <div className={`${LINE} focus-within:border-[#5E6E4F] has-aria-invalid:border-[#B4432F]`}>
            <label htmlFor='contact-email' className={LINE_LABEL}>
              {COPY.from} <span className='sr-only'>{COPY.fromLabel}</span>
            </label>
            <input
              {...register('from')}
              {...errorProps('contact-email-error', errors.from?.message)}
              id='contact-email'
              type='email'
              autoComplete='email'
              readOnly={isPending}
              aria-required='true'
              className='h-14 min-w-0 flex-1 bg-transparent outline-none autofill:shadow-[inset_0_0_0_100px_#fff]'
            />
            <span className='hidden shrink-0 text-[13px] text-[#6F685D] sm:block'>{COPY.replyHint}</span>
          </div>
          {errors.from && <div className='pt-2'><FieldError id='contact-email-error' message={errors.from.message} /></div>}
          {about && (
            <p className={LINE}>
              <span className={LINE_LABEL}>{COPY.about}</span>
              <span className='min-w-0 py-3'>{about}</span>
            </p>
          )}

          <div className='group/message pt-5'>
            <label htmlFor='contact-message' className='block text-[14px] text-[#6F685D] transition-colors duration-300 group-focus-within/message:text-[#4E5D41]'>
              {COPY.message}
            </label>
            <textarea
              {...register('message')}
              {...errorProps('contact-message-error', errors.message?.message)}
              id='contact-message'
              rows={5}
              maxLength={MAX_CONTACT_MESSAGE_LENGTH}
              readOnly={isPending}
              aria-required='true'
              placeholder={COPY.placeholder}
              className='mt-2 block max-h-80 min-h-36 w-full resize-none bg-transparent text-[18px] leading-relaxed tracking-[-0.01em] caret-[#5E6E4F] outline-none field-sizing-content placeholder:text-[#7A7368]'
            />
            <FieldError id='contact-message-error' message={errors.message?.message} />
          </div>
          {error && !isPending && <div className='mt-4'><FormAlert message={sendProblem(error)} /></div>}
        </div>

        <div className='relative -mt-22 flex h-44 items-end justify-center overflow-hidden rounded-b-3xl px-5 pb-6'>
          <EnvelopeFront />
          <button
            type='submit'
            aria-disabled={isPending}
            aria-busy={isPending}
            className='group relative flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#1C1A17] px-7 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E4E7D8] aria-disabled:cursor-wait'
          >
            {isPending ? COPY.sending : COPY.submit}
            <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
          </button>
        </div>
      </form>

      {sent && <MessageSent sent={sent} onAgain={writeAgain} />}
    </div>
  );
}
