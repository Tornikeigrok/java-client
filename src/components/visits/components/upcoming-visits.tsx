import { Link } from 'react-router';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { UPCOMING_COPY as COPY, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { NextVisit } from './next-visit';
import { VisitRow } from './visit-row';
import { VisitsEmpty, VisitsSection } from './visits-section';

export const UpcomingVisits = ({ visits: [next, ...later] }: { visits: Booking[] }) => (
  <VisitsSection
    id='upcoming-title'
    title={COPY.title}
    body={COPY.body}
    delay={MOTION.upcoming}
    action={
      <Link to={COPY.book.to} className='mt-4 inline-block border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>
        {COPY.book.label}
      </Link>
    }
  >
    {next ? <NextVisit visit={next} /> : <VisitsEmpty {...COPY.empty} />}
    {later.length > 0 && (
      <ul className='mt-12 border-t border-[#1C1A17]/15 pt-6'>
        {later.map((visit) => (
          <VisitRow key={visit.id} visit={visit} />
        ))}
      </ul>
    )}
  </VisitsSection>
);
