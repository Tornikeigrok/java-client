import { POINTS_COPY as COPY } from '../constants/settings-constants';
import { usePoints, type Points } from '../hooks/use-points';
import { enter, pointsHeadline } from '../utils/settings-utils';

function PointsProgress({ points, pointsPerVisit, pointsPerWorkplaceVisit, freeVisitAt }: Points) {
  const steps = Math.ceil(freeVisitAt / pointsPerVisit);
  const earned = points >= freeVisitAt;

  return (
    <>
      <div className='flex flex-wrap items-end justify-between gap-x-6 gap-y-2'>
        <p className='text-[17px] font-medium tracking-[-0.015em] text-[#1C1A17]'>{pointsHeadline({ points, pointsPerVisit, freeVisitAt })}</p>
        <p className='text-[14px] text-[#6B655B] tabular-nums'>
          <span className='text-[34px] leading-[0.8] font-semibold tracking-[-0.05em] text-[#1C1A17]'>{points.toLocaleString('en-US')}</span>
          {' / '}{freeVisitAt.toLocaleString('en-US')} {COPY.unit}
        </p>
      </div>

      <div
        role='progressbar'
        aria-label={COPY.progress}
        aria-valuemin={0}
        aria-valuemax={freeVisitAt}
        aria-valuenow={Math.min(points, freeVisitAt)}
        className='mt-5 flex gap-1.5'
      >
        {Array.from({ length: steps }, (_, i) => {
          const filled = Math.min(Math.max(points / pointsPerVisit - i, 0), 1);
          return (
            <span key={i} className='h-2 flex-1 overflow-hidden rounded-full bg-[#1C1A17]/10'>
              <span
                className={`block h-full origin-left rounded-full motion-safe:animate-rule-x ${earned ? 'bg-[#C9963F]' : 'bg-[#5E6E4F]'}`}
                style={{ width: `${filled * 100}%`, ...enter(i + 5) }}
              />
            </span>
          );
        })}
      </div>

      <p className='mt-4 max-w-[60ch] text-[13px] leading-relaxed text-pretty text-[#6B655B]'>{COPY.rules(pointsPerVisit, pointsPerWorkplaceVisit, freeVisitAt)}</p>
    </>
  );
}

export function PointsPanel() {
  const { data, isPending, refetch } = usePoints();

  if (data) return <PointsProgress {...data} />;

  return (
    <div className='min-h-28 text-[15px] text-[#6B655B]'>
      <p>{isPending ? COPY.loading : COPY.error}</p>
      {!isPending && (
        <button
          type='button'
          onClick={() => refetch()}
          className='mt-3 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
        >
          {COPY.retry}
        </button>
      )}
    </div>
  );
}
