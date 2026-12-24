import type { ReactNode } from 'react';
import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';

interface VisitsSectionProps {
  id: string;
  title: string;
  body: string;
  delay: number;
  action?: ReactNode;
  children: ReactNode;
}

export function VisitsSection({ id, title, body, delay, action, children }: VisitsSectionProps) {
  return (
    <section aria-labelledby={id} className='relative grid gap-x-16 gap-y-8 pt-8 pb-16 lg:grid-cols-[240px_1fr] lg:pt-10 lg:pb-24'>
      <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17] motion-safe:animate-rule-x' style={startAt(delay)} />
      <div className='self-start motion-safe:animate-item-in lg:sticky lg:top-24' style={startAt(delay + 80)}>
        <h2 id={id} className='text-[24px] leading-tight font-medium tracking-[-0.03em] text-[#1C1A17]'>{title}</h2>
        <p className='mt-1.5 max-w-[30ch] text-[15px] leading-normal text-[#6B655B]'>{body}</p>
        {action}
      </div>
      <div className='min-w-0 motion-safe:animate-item-in' style={startAt(delay + 160)}>{children}</div>
    </section>
  );
}

export function VisitsEmpty({ title, body }: { title: string; body: string }) {
  return (
    <>
      <h3 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17]'>{title}</h3>
      <p className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{body}</p>
    </>
  );
}
