import type { CSSProperties } from 'react';
import { Toaster as Sonner } from 'sonner';

const mark = (color: string) => (
  <span className={`grid size-7 place-items-center rounded-full ${color}`}>
    <svg viewBox='0 0 24 24' className='size-3.5' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      <path d='m5 12.5 4.5 4.5L19 7.5' />
    </svg>
  </span>
);

// For good news use toast.success; for something that is done but isn't, such as a cancellation, toast.info.
const ICONS = { success: mark('bg-[#8FA67A] text-[#1C1A17]'), info: mark('bg-[#FBFAF7]/15 text-[#FBFAF7]') };

// Sonner's own look is off (unstyled), so these classes are all of it. It still does the motion, stacking and swiping.
const CLASS_NAMES = {
  toast: 'flex w-(--width) items-start gap-3.5 rounded-2xl bg-[#1C1A17] p-4 text-[#FBFAF7] shadow-[0_18px_40px_-12px_rgba(28,26,23,0.45)]',
  icon: 'shrink-0',
  content: 'min-w-0 flex-1',
  title: 'font-serif text-[22px] leading-7 tracking-[-0.01em]',
  description: 'mt-0.5 text-[14px] leading-normal text-[#FBFAF7]/75',
  closeButton:
    'order-last -mt-1 -mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#FBFAF7]/60 outline-none transition-colors hover:bg-[#FBFAF7]/10 hover:text-[#FBFAF7] focus-visible:ring-2 focus-visible:ring-[#8FA67A]',
};

// The app's only toaster: with a second one on the page, every message would show twice.
export const Toaster = () => (
  <Sonner position='bottom-left' style={{ '--width': '22.25rem' } as CSSProperties} expand closeButton duration={6000} icons={ICONS} toastOptions={{ unstyled: true, classNames: CLASS_NAMES }} />
);
