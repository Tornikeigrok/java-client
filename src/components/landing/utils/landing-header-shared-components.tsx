import { Link } from 'react-router';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { GlideHighlight, useGlideHighlight } from '@/ui/glide-highlight';
import { CONTACT_LABEL, navLinks } from '../constants/landing-header-constants';

const NAV_LINK = 'relative rounded-full px-4 py-2 text-[14px] text-[#4A463F] transition-colors duration-300 outline-none hover:text-[#1C1A17] focus-visible:text-[#1C1A17]';

// Same hover treatment as the dashboard nav: a soft pill glides to the hovered link.
export function NavLinks({ className }: { className: string }) {
  const glide = useGlideHighlight();

  return (
    <nav aria-label='Main' className={`relative ${className}`} onMouseLeave={glide.hide}>
      <GlideHighlight slot={glide.slot} visible={glide.visible} />
      {navLinks.map((link) => (
        <a
          key={link.href}
          href={link.href}
          onMouseEnter={glide.show}
          onFocus={glide.show}
          onBlur={glide.hide}
          className={NAV_LINK}
        >
          {link.label}
        </a>
      ))}
      <Link to={CONTACT_ROUTE} onMouseEnter={glide.show} onFocus={glide.show} onBlur={glide.hide} className={NAV_LINK}>
        {CONTACT_LABEL}
      </Link>
    </nav>
  );
}
