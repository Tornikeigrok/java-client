import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch, type Control } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { Field, FormAlert, SubmitButton, TextInput } from '@/components/auth/components/auth-form-parts';
import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { ROW_INPUT, errorProps } from '@/components/auth/utils/auth-form-utils';
import { ChevronIcon, HouseIcon, PlusIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { addressValidation, type AddressValidationType } from '@/lib/utils/input-validation';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/ui/radix-dialog';
import { ADDRESS_COPY, ADDRESS_MODAL_COPY as COPY, ADDRESS_PARAM, ADDRESS_PARAM_VALUE, US_STATES } from '../constants/address-constants';
import { useSaveAddress } from '../hooks/use-save-address';
import { addressErrorMessage, addressLines } from '../utils/address-utils';

const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
const AIRMAIL = 'bg-[repeating-linear-gradient(115deg,#5E6E4F_0_14px,transparent_14px_24px,#C9963F_24px_38px,transparent_38px_48px)]';

function LabelLine({ text }: { text: string }) {
  return (
    <span className='relative block h-7'>
      <span className={`absolute inset-x-0 bottom-1 border-b border-dashed border-[#1C1A17]/25 motion-safe:transition-opacity ${EASE} ${text ? 'opacity-0' : ''}`} />
      <span className={`absolute inset-0 truncate text-[17px] leading-7 tracking-[-0.015em] text-[#1C1A17] motion-safe:transition-[opacity,translate] ${EASE} ${text ? '' : 'translate-y-1 opacity-0'}`}>
        {text}
      </span>
    </span>
  );
}

function MailingLabel({ name, control }: { name: string; control: Control<AddressValidationType> }) {
  const address = useWatch({ control });
  const [street, place] = addressLines(address);
  const complete = addressValidation.safeParse(address).success;

  return (
    <div aria-hidden='true' className='relative overflow-hidden rounded-[12px] bg-[#FDFCFA] px-5 pt-4 pb-6 shadow-[0_1px_2px_rgba(28,26,23,0.06),0_18px_30px_-16px_rgba(28,26,23,0.4)]'>
      <div className='pr-20'>
        <p className='text-[12px] text-[#7A7368]'>{COPY.visitTo}</p>
        <p className='truncate font-serif text-[26px] leading-8 tracking-[-0.01em] text-[#1C1A17] italic'>{name}</p>
      </div>
      <div className='mt-1 pr-16'>
        <LabelLine text={street} />
        <LabelLine text={place} />
      </div>

      <span className={`absolute top-4 right-5 grid h-14 w-12 place-items-center rounded-[3px] border border-dashed motion-safe:transition-colors ${EASE} ${complete ? 'border-[#5E6E4F] bg-[#5E6E4F] text-[#FBFAF7]' : 'border-[#5E6E4F]/60 bg-[#E6E7D8] text-[#4E5D41]'}`}>
        <HouseIcon className='size-6' />
      </span>
      <svg
        viewBox='0 0 92 48'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        className={`absolute top-11 right-9 w-[92px] -rotate-12 text-[#1C1A17]/60 motion-safe:transition-[opacity,scale] ${EASE} ${complete ? '' : 'scale-150 opacity-0'}`}
      >
        <circle cx='68' cy='24' r='21' />
        <circle cx='68' cy='24' r='16' />
        <path d='m61 24.5 5 5 9.5-10.5M2 14c7-5 13 5 20 0s13 5 20 0M2 24c7-5 13 5 20 0s13 5 20 0M2 34c7-5 13 5 20 0s13 5 20 0' />
      </svg>
      <span className={`absolute inset-x-0 bottom-0 h-1.5 ${AIRMAIL}`} />
    </div>
  );
}

function AddressForm({ user, onSaved }: { user: SignInResponse; onSaved: () => void }) {
  const { mutate, isPending, error } = useSaveAddress();
  const { register, handleSubmit, control, formState: { errors } } = useForm<AddressValidationType>({
    resolver: zodResolver(addressValidation),
    defaultValues: {
      street: user.street ?? '',
      unit: user.unit ?? '',
      city: user.city ?? '',
      state: user.state ?? '',
      zip: user.zip ?? '',
    },
  });
  const { street, unit, city, state, zip } = COPY.fields;

  return (
    <>
      <div className='bg-[#E6E7D8] px-6 pt-6 pb-7 sm:px-8 sm:pt-7'>
        <DialogTitle className='text-[32px]! leading-[0.98] text-balance font-medium! tracking-[-0.045em]! sm:text-[40px]!'>{COPY.title}</DialogTitle>
        <DialogDescription className='mt-3! mb-6 text-[#2E2B26]!'>{COPY.body}</DialogDescription>
        <MailingLabel name={`${user.firstName} ${user.lastName}`} control={control} />
      </div>

      <form noValidate onSubmit={handleSubmit((address) => mutate(address, { onSuccess: onSaved }))} className='grid grid-cols-2 gap-x-6 gap-y-5 px-6 pt-6 pb-6 sm:px-8 sm:pb-8'>
        <div className='col-span-2'>
          <Field id='address-street' label={street.label} error={errors.street?.message} step={1}>
            <TextInput {...register('street')} id='address-street' error={errors.street?.message} autoFocus autoComplete='address-line1' placeholder={street.placeholder} />
          </Field>
        </div>
        <Field id='address-unit' label={unit.label} error={errors.unit?.message} step={2}>
          <TextInput {...register('unit')} id='address-unit' error={errors.unit?.message} autoComplete='address-line2' placeholder={unit.placeholder} />
        </Field>
        <Field id='address-city' label={city.label} error={errors.city?.message} step={2}>
          <TextInput {...register('city')} id='address-city' error={errors.city?.message} autoComplete='address-level2' placeholder={city.placeholder} />
        </Field>
        <Field id='address-state' label={state.label} error={errors.state?.message} step={3}>
          <div className='relative'>
            <select
              {...register('state')}
              {...errorProps('address-state-error', errors.state?.message)}
              id='address-state'
              autoComplete='address-level1'
              className={`${ROW_INPUT} cursor-pointer appearance-none truncate pr-6 has-[option[value='']:checked]:text-[#A39C90]`}
            >
              <option value=''>{state.placeholder}</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <ChevronIcon className='pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-[#6F685D]' />
          </div>
        </Field>
        <Field id='address-zip' label={zip.label} error={errors.zip?.message} step={3}>
          <TextInput {...register('zip')} id='address-zip' error={errors.zip?.message} inputMode='numeric' autoComplete='postal-code' placeholder={zip.placeholder} />
        </Field>

        <div className='col-span-2'>
          <FormAlert message={error && addressErrorMessage(error)} />
          <SubmitButton label={COPY.save} pendingLabel={COPY.saving} pending={isPending} step={4} />
        </div>
      </form>
    </>
  );
}

export function AddressModal({ user }: { user: SignInResponse }) {
  const [params] = useSearchParams();
  const [open, setOpen] = useState(() => !user.street && params.get(ADDRESS_PARAM) === ADDRESS_PARAM_VALUE);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className='group inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#E6E7D8] px-4 text-[14px] font-semibold text-[#3E4A34] transition-colors duration-300 hover:bg-[#DADDC8] focus-visible:ring-4 focus-visible:ring-[#5E6E4F]/30 focus-visible:outline-none'>
        {!user.street && <PlusIcon className={`-ml-0.5 size-4 motion-safe:transition-[rotate] ${EASE} group-hover:rotate-90`} />}
        {user.street ? ADDRESS_COPY.edit : ADDRESS_COPY.add}
      </DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] max-w-[480px]! overflow-y-auto overscroll-contain rounded-[28px]! border-0! p-0!'>
        <AddressForm user={user} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
