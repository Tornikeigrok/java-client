import { useRef } from 'react';
import { m, useInView } from 'motion/react';
import { Link } from 'react-router';
import { quoteRoute } from '@/components/dashboard/constants/dashboard-header-constants';
import { FADE_UP, IN_VIEW, PRICING_EXTRAS, SCOPE_PLAN_CELLS, SERVICES, SERVICES_HEADING, STAGGER } from './constants/landing-body-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { CheckIcon } from './utils/icons';

const TONES = [
  { card: 'bg-[#F1ECE3] text-[#1C1A17]', soft: 'text-[#4A463F]', accent: 'text-[#5E6E4F]', cell: 'bg-[#5E6E4F]', link: 'dark' },
  { card: 'bg-[#D5DCC9] text-[#1C1A17]', soft: 'text-[#3F3C35]', accent: 'text-[#4F5E42]', cell: 'bg-[#4F5E42]', link: 'dark' },
  { card: 'bg-[#36412D] text-[#FBFAF7]', soft: 'text-[#DDE3D3]', accent: 'text-[#C9D3BC]', cell: 'bg-[#C9D3BC]', link: 'light' },
] as const;

const LAST = SERVICES.length - 1;

const stackPosition = (i: number) => ({
  top: `calc(5rem + ${i} * var(--step))`,
  marginTop: i === 0 ? undefined : `calc(0.75rem - ${LAST - i + 1} * var(--step))`,
  marginBottom: `calc(${LAST - i} * var(--step))`,
});

function ScopeGrid({ cells, fill }: { cells: number[]; fill: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const lit = useInView(ref, { once: true, amount: 0.8 });

  return (
    <div ref={ref} className='grid grid-cols-4 gap-1.5' aria-hidden='true'>
      {Array.from({ length: SCOPE_PLAN_CELLS }, (_, c) => {
        const order = cells.indexOf(c);
        return (
          <span key={c} className='h-11 rounded-[10px] border border-current/15'>
            {order !== -1 && (
              <span
                className={`-m-px block h-11 rounded-[10px] transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${fill} ${lit ? '' : 'opacity-0 motion-safe:scale-75'}`}
                style={{ transitionDelay: `${250 + order * 70}ms` }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

export function ServicesMobile() {
  return (
    <section id='services' className='scroll-mt-20 px-4 pt-24'>
      <m.div {...IN_VIEW} variants={STAGGER} className='px-2'>
        <m.h2 variants={FADE_UP} className='text-[min(15vw,68px)] leading-[0.92] font-medium tracking-[-0.05em] text-[#1C1A17]'>
          {SERVICES_HEADING.title}
          <br />
          {SERVICES_HEADING.accent}
        </m.h2>
        <m.p variants={FADE_UP} className='mt-5 text-[17px] leading-relaxed text-[#4A463F]'>
          {SERVICES_HEADING.aside}
        </m.p>
      </m.div>

      <m.ul
        id='pricing'
        {...IN_VIEW}
        variants={STAGGER}
        className='mt-9 flex scroll-mt-20 flex-col [--step:clamp(0.5rem,calc((100svh-32.5rem)/2),3.5rem)]'
      >
        {SERVICES.map((service, i) => {
          const tone = TONES[i % TONES.length];
          return (
            <m.li
              key={service.name}
              variants={FADE_UP}
              className={`flex min-h-[27.5rem] flex-col rounded-[28px] px-5 pb-5 shadow-[0_-12px_32px_-20px_rgba(28,26,23,0.4)] [@media(orientation:portrait)_and_(min-height:32.5rem)]:sticky ${tone.card}`}
              style={stackPosition(i)}
            >
              <div className='flex h-14 shrink-0 items-center justify-between gap-3 whitespace-nowrap'>
                <h3 className='text-[min(6.4vw,26px)] leading-none font-medium tracking-[-0.04em]'>
                  <Link to={service.to} className='underline decoration-current/25 decoration-1 underline-offset-[0.2em] transition-colors hover:decoration-current'>{service.name}</Link>
                </h3>
                <span className='text-[15px] font-medium tabular-nums'>{service.price}</span>
              </div>

              <ScopeGrid cells={service.scope.cells} fill={tone.cell} />
              <p className={`mt-2.5 text-[13px] leading-[18px] ${tone.soft}`}>{service.scope.label}</p>

              <p className='mt-4 text-[17px] leading-6 tracking-[-0.01em] text-pretty'>{service.pitch}</p>

              <ul className={`mt-5 mb-6 grid gap-2 text-[15px] leading-5 ${tone.soft}`}>
                {service.includes.map((item) => (
                  <li key={item} className='flex gap-2.5'>
                    <CheckIcon className={`mt-0.5 size-4 shrink-0 ${tone.accent}`} />
                    {item}
                  </li>
                ))}
              </ul>

              <div className='mt-auto grid [&>a]:justify-between'>
                <ArrowPillLink to={quoteRoute(service.contactService)} tone={tone.link}>
                  <span>
                    Get a quote{' '}
                    <span className='sr-only'>for {service.name}</span>
                  </span>
                </ArrowPillLink>
              </div>
            </m.li>
          );
        })}
      </m.ul>

      <ul className='mt-10 divide-y divide-[#1C1A17]/12 px-2 text-[15px] leading-relaxed text-[#4A463F]'>
        {PRICING_EXTRAS.map((extra) => (
          <li key={extra.label} className='py-5 first:pt-0 last:pb-0'>
            <span className='block text-[17px] font-medium tracking-[-0.015em] text-[#1C1A17]'>{extra.label}</span> {extra.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
