import { PLACES, PLACE_LEGEND, type Place } from '../constants/dashboard-room-selection-constants';
import { EASE } from '../utils/dashboard-booking-shared-components';
import { HouseIcon, WorkplaceIcon } from '../utils/dashboard-header-shared-components';

const ICONS: Record<Place, typeof HouseIcon> = { HOME: HouseIcon, WORKPLACE: WorkplaceIcon };

export function PlaceSwitch({ initial }: { initial: Place }) {
  return (
    <fieldset className='group/place mb-9 min-w-0 motion-safe:animate-item-in lg:mb-11'>
      <legend className='pb-3 text-[14px] text-[#6B655B]'>{PLACE_LEGEND}</legend>
      <div className='relative grid grid-cols-2 rounded-[20px] bg-[#F1EDE4] p-1.5'>
        <span
          aria-hidden='true'
          className={`absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-[14px] bg-[#1C1A17] motion-safe:transition-[translate] ${EASE} group-has-[[value=WORKPLACE]:checked]/place:translate-x-full`}
        />
        {PLACES.map(({ value, label, hint }) => {
          const Icon = ICONS[value];
          return (
            <label
              key={value}
              className='relative flex min-h-16 cursor-pointer items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-[#1C1A17] transition-colors duration-300 has-checked:text-[#FBFAF7] has-focus-visible:ring-2 has-focus-visible:ring-[#5E6E4F] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[#FBFAF7] sm:px-5'
            >
              <input type='radio' name='place' value={value} defaultChecked={value === initial} className='peer sr-only' />
              <Icon className='size-5 shrink-0 max-[359px]:hidden' />
              <span className='min-w-0 peer-checked:[&>span+span]:text-[#FBFAF7]/80'>
                <span className='block text-[17px] leading-tight font-medium tracking-[-0.02em] sm:text-[19px]'>{label}</span>{' '}
                <span className='mt-0.5 hidden text-[14px] leading-snug text-[#5F594F] transition-colors duration-300 sm:block'>{hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
