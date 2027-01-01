import { useFormState, useWatch, type UseFormReturn } from 'react-hook-form';
import { FieldError, FormAlert } from '@/components/auth/components/auth-form-parts';
import { errorProps } from '@/components/auth/utils/auth-form-utils';
import { ArrowIcon, CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { visitorContactValidation, type VisitorContactType } from '@/lib/utils/input-validation';
import { MAX_VISITOR_MESSAGE_LENGTH, VISITOR_COPY as COPY, VISITOR_SERVICES } from '../constants/contact-constants';
import { useSendMessage } from '../hooks/use-send-message';
import { sendProblem, visitorMessage } from '../utils/contact-utils';
import { DetailField } from './detail-field';
import { ServiceIcon } from './service-icon';

const LABEL = 'mb-2 block text-[14px] font-medium text-[#1C1A17]';
const HINT = 'font-normal text-[#6B655B]';
const BOX =
  'block w-full rounded-2xl border border-[#1C1A17]/20 bg-white px-4 text-[16px] text-[#1C1A17] caret-[#4E5D41] shadow-[0_1px_2px_rgba(28,26,23,0.05)] outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-[#7A7368] hover:border-[#1C1A17]/40 focus:border-[#4E5D41] focus:shadow-[0_0_0_4px_rgba(94,110,79,0.16)] aria-invalid:border-[#B4432F] aria-invalid:focus:shadow-[0_0_0_4px_rgba(180,67,47,0.12)]';

const { shape } = visitorContactValidation;

export function VisitorForm({ form, onSent }: { form: UseFormReturn<VisitorContactType>; onSent: (body: VisitorContactType) => void }) {
  const { mutate, isPending, error } = useSendMessage();
  const { register, handleSubmit, control } = form;
  const { errors } = useFormState({ control });
  const [name, from, zip, phone] = useWatch({ control, name: ['name', 'from', 'zip', 'phone'] });

  const send = (body: VisitorContactType) => {
    if (isPending) return;
    mutate({ from: body.from, message: visitorMessage(body) }, { onSuccess: () => onSent(body) });
  };

  return (
    <form noValidate aria-labelledby='contact-title' onSubmit={handleSubmit(send)} className='flex flex-col gap-6'>
      <div className='grid grid-cols-[2fr_3fr] items-start gap-2.5 sm:grid-cols-2'>
        <DetailField {...register('name')} name='name' label={COPY.name} error={errors.name?.message} done={shape.name.safeParse(name).success} autoComplete='name' maxLength={80} aria-required='true' readOnly={isPending} className='col-span-2 sm:col-span-1' />
        <DetailField {...register('from')} name='from' label={COPY.email} error={errors.from?.message} done={shape.from.safeParse(from).success} type='email' autoComplete='email' aria-required='true' readOnly={isPending} className='col-span-2 sm:col-span-1' />
        <DetailField {...register('zip')} name='zip' label={COPY.zip} error={errors.zip?.message} done={shape.zip.safeParse(zip).success} inputMode='numeric' autoComplete='postal-code' maxLength={10} aria-required='true' readOnly={isPending} />
        <DetailField {...register('phone')} name='phone' label={COPY.phone} hint={COPY.optional} error={errors.phone?.message} done={!!phone && shape.phone.safeParse(phone).success} type='tel' autoComplete='tel' maxLength={25} readOnly={isPending} />
      </div>

      <fieldset className='min-w-0'>
        <legend className={LABEL}>
          {COPY.serviceLegend} <span className={HINT}>{COPY.optional}</span>
        </legend>
        <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 ${isPending ? 'pointer-events-none' : ''}`}>
          {VISITOR_SERVICES.map(({ label, zone }) => (
            <label
              key={zone}
              className='group/service relative flex min-h-22 cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-[#1C1A17]/20 bg-white p-3.5 shadow-[0_1px_2px_rgba(28,26,23,0.05)] text-[15px] leading-tight text-[#2E2B26] transition-colors duration-300 hover:border-[#4E5D41] has-checked:border-[#4E5D41] has-checked:bg-[#E9ECDD] has-checked:text-[#1C1A17] has-focus-visible:shadow-[0_0_0_2px_#4E5D41]'
            >
              <input {...register('service')} type='radio' value={label} className='sr-only' />
              <ServiceIcon zone={zone} className='size-6 text-[#5E6E4F]' />
              {label}
              <span
                aria-hidden='true'
                className='absolute top-3.5 right-3.5 grid size-5 place-items-center rounded-full border-[1.5px] border-[#1C1A17]/30 text-white transition-colors duration-300 group-hover/service:border-[#4E5D41] group-has-checked/service:border-[#4E5D41] group-has-checked/service:bg-[#4E5D41]'
              >
                <CheckIcon className='size-3 opacity-0 transition-opacity duration-300 group-has-checked/service:opacity-100' />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className='flex flex-col gap-2'>
        <div>
          <label htmlFor='visitor-message' className={LABEL}>{COPY.message}</label>
          <textarea
            {...register('message')}
            {...errorProps('visitor-message-error', errors.message?.message)}
            id='visitor-message'
            rows={4}
            maxLength={MAX_VISITOR_MESSAGE_LENGTH}
            readOnly={isPending}
            aria-required='true'
            placeholder={COPY.placeholder}
            className={`${BOX} max-h-72 min-h-30 resize-none py-3 leading-relaxed field-sizing-content`}
          />
        </div>
        <FieldError id='visitor-message-error' message={errors.message?.message} />
      </div>

      {error && !isPending && <FormAlert message={sendProblem(error)} />}

      <button
        type='submit'
        aria-disabled={isPending}
        aria-busy={isPending}
        className='group flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#36412D] text-[16px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#FBFAF7] aria-disabled:cursor-wait'
      >
        {isPending ? COPY.sending : COPY.submit}
        <ArrowIcon className='size-4.5 transition-transform duration-300 group-hover:translate-x-1' />
      </button>
    </form>
  );
}
