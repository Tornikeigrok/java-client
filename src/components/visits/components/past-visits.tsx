import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { PAST_COPY as COPY, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { VisitRow } from './visit-row';
import { VisitsEmpty, VisitsSection } from './visits-section';

export const PastVisits = ({ visits }: { visits: Booking[] }) => (
  <VisitsSection id='past-title' title={COPY.title} body={COPY.body} delay={MOTION.past}>
    {visits.length ? (
      <ul>
        {visits.map((visit) => (
          <VisitRow key={visit.id} visit={visit} />
        ))}
      </ul>
    ) : (
      <VisitsEmpty {...COPY.empty} />
    )}
  </VisitsSection>
);
