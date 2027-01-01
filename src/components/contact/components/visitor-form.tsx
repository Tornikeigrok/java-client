import { useFormState, useWatch, type UseFormReturn } from 'react-hook-form';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { ArrowIcon, CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { visitorContactValidation, type VisitorContactType } from '@/lib/utils/input-validation';
import { MAX_VISITOR_MESSAGE_LENGTH, OTHER_SERVICE, VISITOR_COPY as COPY, VISITOR_SERVICES } from '../constants/contact-constants';
import { useSendMessage } from '../hooks/use-send-message';
import { FIELD_BOX, INPUT_BOX, sendProblem, visitorMessage } from '../utils/contact-utils';
import { DetailField } from './detail-field';
import { ServiceIcon } from './service-icon';

const LABEL = 'block font-serif text-[24px] leading-none tracking-[-0.01em]';

const { shape } = visitorContactValidation;

export function VisitorForm({ form, onSent }: { form: UseFormReturn<VisitorContactType>; onSent: (body: VisitorContactType) => void }) {
  const { mutate, isPending, error } = useSendMessage();
  const { register, handleSubmit, control } = form;
  const { errors } = useFormState({ control });
  const [name, from, zip, phone, service, other] = useWatch({ control, name: ['name', 'from', 'zip', 'phone', 'service', 'other'] });

  const send = (body: VisitorContactType) => {
    if (isPending) return;
    mutate({ from: body.from, message: visitorMessage(body) }, { onSuccess: () => onSent(body) });
  };

  return (
    <form noValidate aria-labelledby='contact-title' onSubmit={handleSubmit(send)} className='flex flex-col gap-12'>
      <fieldset className='min-w-0'>
        <legend className={LABEL}>
          {COPY.serviceLegend} <span className='ml-1 font-sans text-[14px] tracking-normal text-[#6B655B]'>{COPY.optional}</span>
        </legend>
        <div className={`mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 ${isPending ? 'pointer-events-none' : ''}`}>
          {VISITOR_SERVICES.map(({ label, zone }) => (
            <label
              key={zone}
              className={`group/service ${FIELD_BOX} isolate flex min-h-30 cursor-pointer flex-col justify-between gap-4 px-3 pt-4 pb-3.5 text-[15px] leading-tight tracking-[-0.01em] text-[#1C1A17] outline-[#5E6E4F] before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#E6E7D7] before:transition-[scale] before:duration-700 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-y-[0.12] has-checked:border-[#4E5D41]/60! has-checked:before:scale-y-100 has-checked:after:scale-x-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 motion-reduce:before:transition-none`}
            >
              <input {...register('service')} type='radio' value={label} className='sr-only' />
              <ServiceIcon
                zone={zone}
                className='size-8 text-[#5E6E4F] transition-[color,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/service:-translate-y-0.5 group-has-checked/service:text-[#36412D] motion-reduce:transition-none'
              />
              {label}
              <span
                aria-hidden='true'
                className='absolute top-3 right-3 grid size-4.5 scale-50 place-items-center rounded-full bg-[#4E5D41] text-white opacity-0 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-has-checked/service:scale-100 group-has-checked/service:opacity-100 motion-reduce:transition-none'
              >
                <CheckIcon className='size-3' />
              </span>
            </label>
          ))}
        </div>
        {service === OTHER_SERVICE && (
          <div className='mt-4 motion-safe:animate-item-in'>
            <DetailField {...register('other')} label={COPY.other} error={errors.other?.message} done={!!other?.trim()} maxLength={80} readOnly={isPending} />
          </div>
        )}
      </fieldset>

      <div className='grid items-start gap-5 sm:grid-cols-2'>
        <DetailField {...register('name')} label={COPY.name} error={errors.name?.message} done={shape.name.safeParse(name).success} autoComplete='name' maxLength={80} aria-required='true' readOnly={isPending} />
        <DetailField {...register('from')} label={COPY.email} error={errors.from?.message} done={shape.from.safeParse(from).success} type='email' autoComplete='email' aria-required='true' readOnly={isPending} />
        <DetailField {...register('zip')} label={COPY.zip} error={errors.zip?.message} done={shape.zip.safeParse(zip).success} inputMode='numeric' autoComplete='postal-code' maxLength={10} aria-required='true' readOnly={isPending} />
        <DetailField {...register('phone')} label={COPY.phone} hint={COPY.optional} error={errors.phone?.message} done={!!phone && shape.phone.safeParse(phone).success} type='tel' autoComplete='tel' maxLength={25} readOnly={isPending} />
      </div>

      <div className='flex flex-col gap-4'>
        <label htmlFor='visitor-message' className={LABEL}>{COPY.message}</label>
        <div className={INPUT_BOX}>
          <textarea
            {...register('message')}
            {...errorProps('visitor-message-error', errors.message?.message)}
            id='visitor-message'
            rows={4}
            maxLength={MAX_VISITOR_MESSAGE_LENGTH}
            readOnly={isPending}
            aria-required='true'
            placeholder={COPY.placeholder}
            className='block max-h-72 min-h-36 w-full resize-none bg-transparent px-4 py-4 text-[17px] leading-relaxed tracking-[-0.015em] caret-[#4E5D41] outline-none field-sizing-content placeholder:text-[#6B655B]'
          />
        </div>
        <FieldError id='visitor-message-error' message={errors.message?.message} />
      </div>

      {error && !isPending && <FormAlert message={sendProblem(error)} />}

      <div className='flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between'>
        <p className='text-[14px] leading-relaxed text-pretty text-[#5F594F]'>{COPY.area}</p>
        <button
          type='submit'
          aria-disabled={isPending}
          aria-busy={isPending}
          className='group flex h-12 shrink-0 cursor-pointer items-center justify-between gap-5 rounded-full bg-[#1C1A17] pr-1.5 pl-6 text-[15px] font-medium text-[#FBFAF7] outline-none transition-[background-color,scale] duration-300 hover:bg-[#2E2B26] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#FBFAF7] active:scale-[0.98] aria-disabled:cursor-wait'
        >
          {isPending ? COPY.sending : COPY.submit}
          <span className='grid size-9 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
            <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45' />
          </span>
        </button>
      </div>
    </form>
  );
}
