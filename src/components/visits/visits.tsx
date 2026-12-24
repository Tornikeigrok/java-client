import { AllVisits } from './components/all-visits';
import { VISITS_META } from './constants/visits-constants';

export const Visits = () => {
  return (
    <main aria-labelledby='visits-title' className='min-h-screen bg-[#FBFAF7]'>
      <title>{VISITS_META.title}</title>
      <meta name='description' content={VISITS_META.description} />
      <meta name='robots' content='noindex, nofollow' />
      
      <AllVisits />
    </main>
  );
};
