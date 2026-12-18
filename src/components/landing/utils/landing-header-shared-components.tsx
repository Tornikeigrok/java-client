import { navLinks } from "../constants/landing-header-constants"

const DEFAULT_LINK_CLASS = 'group relative flex items-baseline gap-1.5 py-2 text-[14px] text-[#4A463F] transition-colors hover:text-[#1C1A17]';


export function NavLinks({ 
    className, 
    linkClassName = DEFAULT_LINK_CLASS, 
    onLinkClick }: 
    { className: string, linkClassName?: string, onLinkClick?: () => void }) {
    return (
        <nav aria-label='Main' className={className}>
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={onLinkClick} className={`${linkClassName}`}>
                {link.label}
                <span className='absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#1C1A17] transition-transform duration-300 group-hover:scale-x-100' />
              </a>
            ))}
        </nav>
    )
}
