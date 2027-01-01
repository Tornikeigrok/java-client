import type { SpaceZone } from '../constants/contact-constants';

const PATHS: Record<SpaceZone, string> = {
  closet: 'M10 6a2 2 0 1 1 2 2v1.500M12 9.500 3.500 15.700A.8.8 0 0 0 4 17h16a.8.8 0 0 0 .5-1.300z',
  kitchen: 'M7 4h10v3H7zM8 7c-1.300.8-2 2-2 3.500V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8.500C18 9 17.300 7.800 16 7M6 13h12',
  garage: 'M3 20V9l9-5 9 5v11M7 20v-8h10v8M7 16h10',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  workplace: 'M5 20V4h10v16M15 9h4v11M3 20h18M8 8h4M8 12h4M8 16h4',
  other: 'M6 12h.01M12 12h.01M18 12h.01',
};

export const ServiceIcon = ({ zone, className }: { zone: SpaceZone; className: string }) => (
  <svg viewBox='0 0 24 24' className={className} fill='none' stroke='currentColor' strokeWidth={zone === 'other' ? 2.5 : 1.5} strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d={PATHS[zone]} vectorEffect='non-scaling-stroke' />
  </svg>
);
