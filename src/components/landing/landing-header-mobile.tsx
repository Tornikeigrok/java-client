import { useRef, useState, type MouseEvent } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Link } from "react-router";
import { CONTACT_ROUTE } from "@/components/dashboard/constants/dashboard-header-constants";
import { BRAND_NAME, CONTACT_LABEL, MENU_ITEM_DELAY_MS, MENU_ITEM_STAGGER_MS, navLinks } from "./constants/landing-header-constants";
import type { LandingHeaderProps } from "./landing-header";
import { Wordmark } from "@/ui/wordmark";

const stagger = (i: number) => ({ animationDelay: `${MENU_ITEM_DELAY_MS + i * MENU_ITEM_STAGGER_MS}ms` });

const SECTION_ITEM = 'block cursor-pointer overflow-hidden py-3 outline-none transition-colors duration-300 select-none';
const SECTION_LABEL = 'block text-[min(8.5vw,36px)] leading-[1.2] font-medium tracking-[-0.045em] motion-safe:animate-rise-in';
const ACTION = 'flex h-13 cursor-pointer items-center justify-center rounded-full text-[15px] font-medium outline-none transition-[background-color,scale] duration-300 active:scale-[0.97]';

export const LandingHeaderMobile = ({ scrolled }: LandingHeaderProps) => {
  const [open, setOpen] = useState(false);
  const pickedHref = useRef<string | null>(null);

  const pickSection = (e: MouseEvent, href: string) => {
    e.preventDefault();
    pickedHref.current = href;
    setOpen(false);
  };

  const scrollToPicked = (e: Event) => {
    const href = pickedHref.current;
    if (!href) return;
    e.preventDefault();
    pickedHref.current = null;
    if (window.location.hash !== href) window.history.pushState(window.history.state, '', href);
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    target.tabIndex = -1;
    target.style.outline = 'none';
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  };

  return (
    <div className='sticky top-0 z-50'>
      <div
        className={`pointer-events-none fixed inset-0 -z-10 bg-[#1C1A17]/50 transition-opacity duration-300 ${open ? '' : 'opacity-0'}`}
        aria-hidden='true'
      />
      <div className='px-3 pt-3'>
        <header
          className={`flex h-14 items-center justify-between gap-3 rounded-full border bg-[#FDFCFA]/90 pr-1.5 pl-5 backdrop-blur-xl transition-shadow duration-500 ${
            scrolled
              ? 'border-[#E6E1D8] shadow-[0_12px_40px_-12px_rgba(28,26,23,0.18)]'
              : 'border-[#E6E1D8]/70 shadow-[0_4px_20px_-12px_rgba(28,26,23,0.12)]'
          }`}
        >
          <Link to='/' className='flex' aria-label={`${BRAND_NAME} home`}>
            <span className="font-serif text-[24px] leading-none tracking-tight text-[#1C1A17]">
              <Wordmark />
            </span>
          </Link>

          <div className='flex items-center gap-1'>
            <Link
              to='/signin'
              className='inline-flex h-11 items-center rounded-full bg-[#1C1A17] px-5 text-[14px] font-medium text-[#FBFAF7] active:bg-[#2E2B26]'
            >
              Book
            </Link>

            <Menu.Root open={open} onOpenChange={setOpen}>
              {/* Two lines that fold into an X while the menu is open */}
              <Menu.Trigger
                aria-label='Menu'
                className='group relative grid size-11 place-items-center rounded-full text-[#1C1A17] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#5E6E4F] active:bg-[#EFEBE3] data-[state=open]:bg-[#36412D] data-[state=open]:text-[#FBFAF7]'
              >
                <span className='absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-300 -translate-y-[4px] group-data-[state=open]:translate-y-0 group-data-[state=open]:rotate-45' />
                <span className='absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-300 translate-x-[3px] translate-y-[4px] scale-x-70 group-data-[state=open]:translate-x-0 group-data-[state=open]:translate-y-0 group-data-[state=open]:scale-x-100 group-data-[state=open]:-rotate-45' />
              </Menu.Trigger>

              <Menu.Portal>
                <Menu.Content
                  align='end'
                  sideOffset={14}
                  collisionPadding={12}
                  onCloseAutoFocus={scrollToPicked}
                  className='z-50 max-h-(--radix-dropdown-menu-content-available-height) w-[calc(100vw-24px)] overflow-y-auto rounded-[28px] bg-[#36412D] p-3 text-[#FBFAF7] outline-none motion-safe:data-[state=open]:animate-panel-in motion-safe:data-[state=closed]:animate-menu-out'
                >
                  <Menu.Group className='divide-y divide-[#FBFAF7]/12 px-3 pt-1 pb-4 [&:has([data-highlighted])>a:not([data-highlighted])]:text-[#FBFAF7]/45'>
                    {navLinks.map((link, i) => (
                      <Menu.Item key={link.href} asChild>
                        <a href={link.href} onClick={(e) => pickSection(e, link.href)} className={SECTION_ITEM}>
                          <span className={SECTION_LABEL} style={stagger(i)}>
                            {link.label}
                          </span>
                        </a>
                      </Menu.Item>
                    ))}
                    <Menu.Item asChild>
                      <Link to={CONTACT_ROUTE} className={SECTION_ITEM}>
                        <span className={SECTION_LABEL} style={stagger(navLinks.length)}>
                          {CONTACT_LABEL}
                        </span>
                      </Link>
                    </Menu.Item>
                  </Menu.Group>

                  <div className='grid grid-cols-2 gap-2 motion-safe:animate-item-in' style={stagger(navLinks.length + 1)}>
                    <Menu.Item asChild>
                      <Link to='/signin' className={`${ACTION} border border-[#FBFAF7]/25 data-highlighted:bg-[#FBFAF7]/10`}>
                        Log in
                      </Link>
                    </Menu.Item>
                    <Menu.Item asChild>
                      <Link to='/signin' className={`${ACTION} bg-[#FBFAF7] text-[#1C1A17] data-highlighted:bg-[#DDE3D3]`}>
                        Book a visit
                      </Link>
                    </Menu.Item>
                  </div>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </header>
      </div>
    </div>
  );
};
