import { useState } from 'react';
import { m } from 'motion/react';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import {
  BILLING,
  PLAN_DOORS,
  PLAN_INNER_WALLS,
  PLAN_OUTER_WALL,
  PLAN_ROOMS,
  PLAN_SIZE,
  PLAN_START,
  PLAN_WINDOWS,
  PRICING_HEADING,
  PRICING_NOTE,
  PRICING_PLANS,
  RECURRING_DISCOUNT_LABEL,
  VISIT_LABEL,
  type PlanRoom,
} from './constants/landing-pricing-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

// Where an item lies before its room is picked: nudged and tipped over. Fixed per item, so it never changes between renders.
const mess = (i: number) => `translate(${((i * 7) % 5) * 3 - 6}px, ${((i * 11) % 7) * 2 - 6}px) rotate(${((i * 47) % 56) - 28}deg)`;

const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';

// Picking a room washes it in sage while its things slide into line. Runs only on a tap; nothing animates at rest.
function RoomDrawing({ room, tidy }: { room: PlanRoom; tidy: boolean }) {
  const [x, y, width, height] = room.box;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} className={`transition-[fill] duration-500 ${tidy ? 'fill-[#C9D3BC]' : 'fill-[#FBFAF7]'}`} />
      {room.fixed.map(([fx, fy, w, h]) => (
        <rect
          key={`${fx}-${fy}`}
          x={fx}
          y={fy}
          width={w}
          height={h}
          rx={5}
          className={`transition-[fill,stroke] duration-500 ${tidy ? 'fill-[#DDE3D3] stroke-[#5E6E4F]' : 'fill-transparent stroke-[#1C1A17]/25'}`}
        />
      ))}
      {room.items.map(([ix, iy, w, h], i) => (
        <rect
          key={i}
          x={ix}
          y={iy}
          width={w}
          height={h}
          rx={2.5}
          className={`origin-center [transform-box:fill-box] motion-safe:transition-[transform,fill,stroke] ${EASE} ${
            tidy ? 'fill-[#FBFAF7] stroke-[#3E4A34]' : 'fill-[#F1ECE3] stroke-[#1C1A17]/30'
          }`}
          style={{ transform: tidy ? 'none' : mess(i), transitionDelay: tidy ? `${i * 25}ms` : '0ms' }}
        />
      ))}
    </g>
  );
}

// The drawing is one decorative SVG; real buttons lie over the rooms, so keyboard and screen readers get plain toggles.
function FloorPlan({ picked, wholeHome, onToggle }: { picked: string[]; wholeHome: boolean; onToggle: (name: string) => void }) {
  return (
    <div role='group' aria-label='Rooms' className='relative' style={{ aspectRatio: `${PLAN_SIZE.width} / ${PLAN_SIZE.height}` }}>
      <svg viewBox={`0 0 ${PLAN_SIZE.width} ${PLAN_SIZE.height}`} className='absolute inset-0 size-full' fill='none' strokeWidth='1.5' aria-hidden='true'>
        {PLAN_ROOMS.map((room) => (
          <RoomDrawing key={room.name} room={room} tidy={wholeHome || picked.includes(room.name)} />
        ))}
        <path d={PLAN_DOORS} className='stroke-[#1C1A17]/25' />
        <path d={PLAN_INNER_WALLS} className='stroke-[#1C1A17]' strokeWidth='3' />
        <path d={PLAN_OUTER_WALL} className='stroke-[#1C1A17]' strokeWidth='6' />
        <path d={PLAN_WINDOWS} className='stroke-[#FBFAF7]' strokeWidth='2.5' />
      </svg>

      {PLAN_ROOMS.map(({ name, box: [x, y, w, h] }) => {
        const on = picked.includes(name);
        return (
          <button
            key={name}
            type='button'
            aria-pressed={on}
            onClick={() => onToggle(name)}
            className='absolute flex cursor-pointer items-start p-2 text-left text-[12px] leading-tight font-medium text-[#1C1A17] transition-colors hover:bg-[#1C1A17]/[0.04] focus-visible:ring-3 focus-visible:ring-[#5E6E4F] focus-visible:outline-none focus-visible:ring-inset sm:p-3.5 sm:text-[14px]'
            style={{ left: pct(x, PLAN_SIZE.width), top: pct(y, PLAN_SIZE.height), width: pct(w, PLAN_SIZE.width), height: pct(h, PLAN_SIZE.height) }}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

function BillingSwitch({ recurring, onChange }: { recurring: boolean; onChange: (recurring: boolean) => void }) {
  return (
    <fieldset className='relative grid grid-cols-2 rounded-full bg-[#E4DFD4] p-1'>
      <legend className='sr-only'>Billing</legend>
      <span
        className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#FBFAF7] shadow-[0_2px_8px_rgba(28,26,23,0.1)] motion-safe:transition-[translate] ${EASE}`}
        style={{ translate: recurring ? '0 0' : '100% 0' }}
        aria-hidden='true'
      />
      {BILLING.map((option) => (
        <label
          key={option.label}
          className='relative flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-[14px] text-[#5F594F] sm:gap-2 transition-colors hover:text-[#1C1A17] has-checked:text-[#1C1A17] has-focus-visible:ring-2 has-focus-visible:ring-[#5E6E4F]'
        >
          <input type='radio' name='billing' className='sr-only' checked={recurring === option.recurring} onChange={() => onChange(option.recurring)} />
          {/* The space keeps label and badge apart for screen readers. */}
          {option.label}{' '}
          {option.recurring && <span className='rounded-full bg-[#DDE3D3] px-2 py-0.5 whitespace-nowrap text-[11px] font-medium text-[#3E4A34]'>{RECURRING_DISCOUNT_LABEL}</span>}
        </label>
      ))}
    </fieldset>
  );
}

export function Pricing() {
  const [picked, setPicked] = useState(PLAN_START);
  const [recurring, setRecurring] = useState(true);

  const count = picked.length;
  // Nothing picked yet: the label shows the smallest plan's price as a starting point.
  const plan = PRICING_PLANS.find((p) => count <= p.maxSpaces)!;
  const wholeHome = plan.maxSpaces === Infinity;
  const discounted = recurring && plan.recurring;
  const price = discounted ? plan.recurring : plan.oneTime;
  const allPicked = count === PLAN_ROOMS.length;

  // Kept in plan order, so the label reads the same however the rooms were tapped.
  const toggle = (name: string) =>
    setPicked((now) => PLAN_ROOMS.map((r) => r.name).filter((n) => (n === name ? !now.includes(n) : now.includes(n))));

  return (
    <section id='pricing' aria-labelledby='pricing-title' className='mx-auto max-w-7xl scroll-mt-28 px-6 py-28 lg:px-10 lg:py-36'>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-6'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {PRICING_HEADING.eyebrow}
          </m.p>
          <m.h2 id='pricing-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {PRICING_HEADING.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{PRICING_HEADING.accent}</em>
          </m.h2>
        </div>
        <m.p variants={FADE_UP} className='max-w-[260px] text-[16px] leading-relaxed text-[#4A463F]'>
          {PRICING_HEADING.aside}
        </m.p>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12'>
        <div className='mx-auto w-full lg:col-span-7 lg:max-w-[52rem]'>
          <FloorPlan picked={picked} wholeHome={wholeHome} onToggle={toggle} />
          <button
            type='button'
            onClick={() => setPicked(allPicked ? [] : PLAN_ROOMS.map((r) => r.name))}
            className='mt-5 border-b border-[#1C1A17]/40 pb-0.5 text-[14px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
          >
            {allPicked ? VISIT_LABEL.clear : VISIT_LABEL.selectAll}
          </button>
        </div>

        {/* The visit as one of the organizer's own hang tags: cut corners, a reinforced hole and its string. */}
        <div className='relative pt-8 lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[36rem]'>
          <svg viewBox='0 0 80 72' className='absolute top-0 left-1/2 z-10 h-[72px] w-20 -translate-x-1/2' fill='none' aria-hidden='true'>
            <circle cx='40' cy='58' r='9' className='fill-[#FBFAF7] stroke-[#5E6E4F]' strokeWidth='4' />
            <path d='M40 58C30 40 14 26 18 12S44 2 46 16S42 44 40 58' className='stroke-[#1C1A17]' strokeWidth='1.5' strokeLinecap='round' />
          </svg>
          <div className='rounded-b-[24px] bg-[#F1ECE3] px-6 pt-14 pb-7 [clip-path:polygon(2.75rem_0,calc(100%-2.75rem)_0,100%_2.75rem,100%_100%,0_100%,0_2.75rem)] sm:px-8'>
            <div className='mt-3 flex items-baseline justify-between text-[13px]'>
              <p className='font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>{VISIT_LABEL.eyebrow}</p>
              <p className='text-[#6B655B] tabular-nums'>
                {count} of {PLAN_ROOMS.length} rooms
              </p>
            </div>

            <div role='status'>
              <h3 className='mt-5 text-[34px] leading-none font-medium tracking-[-0.045em] text-[#1C1A17]'>{count ? plan.name : VISIT_LABEL.empty}</h3>
              {/* Two lines are always reserved, so the label never changes height. */}
              <p className='mt-2.5 min-h-[44px] text-[15px] leading-[22px] text-[#4A463F]'>
                {!count ? VISIT_LABEL.emptyBody : wholeHome ? VISIT_LABEL.wholeHome : picked.join(' + ')}
              </p>

              <p className='mt-4 flex items-baseline gap-2 border-t border-dashed border-[#1C1A17]/25 pt-5'>
                {!count && <span className='text-[14px] text-[#6B655B]'>From</span>}
                {/* Keyed by price, so a new price replays the entrance. */}
                <span key={price} className='inline-block text-[56px] leading-none font-medium tracking-[-0.045em] text-[#1C1A17] tabular-nums motion-safe:animate-item-in'>
                  {price}
                </span>
                <span className='text-[14px] text-[#6B655B]'>{discounted ? '/ visit' : 'one visit'}</span>
              </p>
              <p className='mt-2 h-5 text-[13px] text-[#6B655B]'>
                {discounted ? (
                  <>
                    <s>{plan.oneTime}</s> one-time
                  </>
                ) : (
                  recurring && VISIT_LABEL.noRecurring
                )}
              </p>
            </div>

            <div className='mt-5'>
              <BillingSwitch recurring={recurring} onChange={setRecurring} />
            </div>

            <ul className='mt-6 flex min-h-[114px] flex-col gap-2.5 text-[14px] leading-5 text-[#2E2B26]'>
              {plan.features.map((feature) => (
                <li key={feature} className='flex items-center gap-3'>
                  <svg viewBox='0 0 24 24' className='size-4 shrink-0 text-[#5E6E4F]' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                    <path d='M20 6 9 17l-5-5' />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <div className='mt-6'>
              <ArrowPillLink to='/signin'>
                {!count ? VISIT_LABEL.bookEmpty : `${VISIT_LABEL.book} ${wholeHome ? 'the whole home' : `${count} ${count === 1 ? 'space' : 'spaces'}`}`}
              </ArrowPillLink>
            </div>
          </div>
        </div>
      </m.div>

      {/* Every price in plain text, whatever is picked: for quick comparison and for search engines. */}
      <ul className='mt-12 grid border-t border-[#1C1A17]/12 sm:grid-cols-3 lg:mt-16'>
        {PRICING_PLANS.map((p) => (
          <li
            key={p.name}
            className={`flex items-baseline gap-3 border-b border-[#1C1A17]/12 py-4 text-[15px] transition-colors duration-500 sm:border-b-0 ${
              count > 0 && p === plan ? 'text-[#1C1A17]' : 'text-[#6B655B]'
            }`}
          >
            <span className={`size-2 rounded-full transition-colors duration-500 ${count > 0 && p === plan ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/15'}`} aria-hidden='true' />
            <span className='font-medium'>{p.name}</span>
            <span>{p.spaces}</span>
            <span className='tabular-nums max-sm:ml-auto'>{p.oneTime}</span>
          </li>
        ))}
      </ul>

      <p className='mt-8 text-[15px] text-[#4A463F]'>
        {PRICING_NOTE.text}{' '}
        <a href={PRICING_NOTE.href} className='text-[#1C1A17] underline underline-offset-4 hover:text-[#5E6E4F]'>
          {PRICING_NOTE.link}
        </a>
      </p>
    </section>
  );
}
