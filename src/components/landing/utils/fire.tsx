import { HERO_FIRE } from '../constants/landing-hero-constants';

const GLOW = 'radial-gradient(closest-side, rgba(255,140,50,0.6), rgba(255,120,40,0.22) 50%, transparent)';
const CORE = 'radial-gradient(closest-side, rgba(255,226,150,0.9), rgba(255,150,60,0.45) 55%, transparent)';

// Flickering glow over the fireplace. Place it in a box the size of the ground floor's image; hide it for reduced motion there.
export function Fire() {
  return (
    <div className='absolute aspect-[1.3] w-[17%] -translate-1/2' style={{ left: `${HERO_FIRE.x}%`, top: `${HERO_FIRE.y}%` }}>
      <div className='absolute inset-0 animate-flicker' style={{ backgroundImage: GLOW }} />
      <div className='absolute inset-x-[34%] top-[36%] bottom-[34%] origin-bottom animate-flicker [animation-duration:1.7s]' style={{ backgroundImage: CORE }} />
    </div>
  );
}
