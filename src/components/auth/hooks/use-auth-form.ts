import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldValues } from 'react-hook-form';
import type { ZodType } from 'zod';

export function useAuthForm<T extends FieldValues>(schema: ZodType<T, T>, submit: (data: T) => void) {
  const { register, handleSubmit, formState: { errors } } = useForm<T>({ resolver: zodResolver(schema) });
  return { register, errors, onSubmit: handleSubmit(submit) };
}
