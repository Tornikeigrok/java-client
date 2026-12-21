import type { ReactNode } from 'react';
import { enter } from '../utils/settings-utils';

interface SettingsRowProps {
  id: string;
  title: string;
  description: string;
  step: number;
  children: ReactNode;
}

export function SettingsRow({ id, title, description, step, children }: SettingsRowProps) {
  return (
    <section aria-labelledby={`${id}-title`} className='grid gap-5 py-8 motion-safe:animate-item-in sm:grid-cols-[200px_1fr] sm:gap-10' style={enter(step)}>
      <div>
        <h2 id={`${id}-title`} className='text-[15px] font-semibold tracking-[-0.01em] text-[#1C1A17]'>
          {title}
        </h2>
        <p className='mt-1 text-[13px] text-[#7A7368]'>{description}</p>
      </div>
      <div className='min-w-0'>{children}</div>
    </section>
  );
}
