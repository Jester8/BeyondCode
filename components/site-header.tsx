'use client';

import Link from 'next/link';
import { ArrowUpRightIcon } from '@/components/icons';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const programmeLinks = [
  { href: '/programme', label: 'Programme overview' },
  { href: '/speakers', label: 'Speakers' },
];

const aboutLinks = [
  { href: '/about', label: 'About Beyond Code' },
  { href: '/team', label: 'Team' },
  { href: '/partners', label: 'Partners' },
];

const mobileSections = [
  {
    label: '',
    links: [
      { href: '/', label: 'Home' },
      { href: '/events', label: 'Events' },
    ],
  },
  { label: 'Programme', links: programmeLinks },
  { label: 'About', links: aboutLinks },
  { label: '', links: [{ href: '/merch', label: 'Merch' }] },
];

const tickerItems = [
  'Sat 03.04.2027',
  'Ibadan, Oyo State',
  '11:00 — 15:00 WAT',
  'The Business of Tech',
  'Seats are limited',
];

function navLinkClass(active: boolean) {
  return `relative whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors hover:text-white ${
    active ? 'text-white' : 'text-white/60'
  }`;
}

function ActiveDot({ active }: { active: boolean }) {
  return active ? (
    <span
      aria-hidden="true"
      className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 bg-lime"
    />
  ) : null;
}

function Dropdown({
  label,
  links,
  active,
  pathname,
}: {
  label: string;
  links: { href: string; label: string }[];
  active: boolean;
  pathname: string;
}) {
  return (
    <details name="primary-nav" className="group relative">
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden ${navLinkClass(active)}`}
      >
        {label}
        <span className="h-1.5 w-1.5 rotate-45 border-b border-r border-current transition-transform group-open:-rotate-[135deg]" />
        <ActiveDot active={active} />
      </summary>
      <div className="invisible absolute left-1/2 top-full z-[60] min-w-52 -translate-x-1/2 pt-3 opacity-0 transition group-open:visible group-open:opacity-100">
        <div className="rounded-md border border-white/10 bg-graphite/95 p-1.5 shadow-card backdrop-blur-xl">
          {links.map((link) => {
            const current =
              pathname === link.href ||
              (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? 'page' : undefined}
                onClick={(event) =>
                  event.currentTarget.closest('details')?.removeAttribute('open')
                }
                className={`flex items-center justify-between gap-6 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-semibold transition hover:bg-white/[0.06] hover:text-white ${
                  current ? 'text-lime' : 'text-white/70'
                }`}
              >
                {link.label}
                <span className="font-mono text-[10px] text-white/30">→</span>
              </Link>
            );
          })}
        </div>
      </div>
    </details>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const desktopNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    const closeAll = () =>
      desktopNavRef.current
        ?.querySelectorAll('details[open]')
        .forEach((dropdown) => dropdown.removeAttribute('open'));
    const closeDropdowns = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !desktopNavRef.current?.contains(event.target)
      ) {
        closeAll();
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAll();
    };

    document.addEventListener('pointerdown', closeDropdowns);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeDropdowns);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const programmeActive =
    pathname === '/programme' || pathname.startsWith('/speakers');
  const aboutActive =
    pathname === '/about' ||
    pathname.startsWith('/team') ||
    pathname.startsWith('/partners');

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <section
        aria-label="Event information"
        className="hidden overflow-hidden bg-lime py-1.5 text-ink sm:block"
      >
        <p className="sr-only">
          Saturday 3 April 2027, Ibadan, Oyo State, 11:00am to 3:00pm.
        </p>
        <div className="event-ticker" aria-hidden="true">
          <div className="event-ticker-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 items-center gap-6 px-6 font-mono text-[11px] font-medium uppercase tracking-[0.14em]"
              >
                {[...tickerItems, ...tickerItems].map((detail, index) => (
                  <span key={`${detail}-${index}`} className="flex items-center gap-6">
                    <span>{detail}</span>
                    <span className="h-1 w-1 bg-ink" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        className={`border-b transition-colors duration-300 ${
          scrolled || menuOpen
            ? 'border-white/10 bg-ink/85 backdrop-blur-xl'
            : 'border-white/[0.06] bg-ink/50 backdrop-blur-md'
        }`}
      >
        <div className="relative mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Beyond Code home" className="shrink-0">
            <Image
              src="/assets/beyond-code-logo-white.png"
              alt="Beyond Code"
              width={170}
              height={76}
              priority
              className="h-9 w-auto"
            />
          </Link>

          <nav
            aria-label="Primary"
            ref={desktopNavRef}
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 xl:flex"
          >
            <Link
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={navLinkClass(pathname === '/')}
            >
              Home
              <ActiveDot active={pathname === '/'} />
            </Link>
            <Link
              href="/events"
              aria-current={pathname === '/events' ? 'page' : undefined}
              className={navLinkClass(pathname === '/events')}
            >
              Events
              <ActiveDot active={pathname === '/events'} />
            </Link>
            <Dropdown
              label="Programme"
              links={programmeLinks}
              active={programmeActive}
              pathname={pathname}
            />
            <Dropdown
              label="About"
              links={aboutLinks}
              active={aboutActive}
              pathname={pathname}
            />
            <Link
              href="/merch"
              aria-current={pathname.startsWith('/merch') ? 'page' : undefined}
              className={navLinkClass(pathname.startsWith('/merch'))}
            >
              Merch
              <ActiveDot active={pathname.startsWith('/merch')} />
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/register"
              className="chamfer-sm group hidden min-h-10 items-center gap-2.5 bg-lime px-5 font-display text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition hover:bg-[#a9e01a] xl:inline-flex"
            >
              Register
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-11 w-11 place-items-center rounded-sm border border-white/15 text-white transition hover:border-lime hover:text-lime xl:hidden"
            >
              <span className="sr-only">
                {menuOpen ? 'Close menu' : 'Open menu'}
              </span>
              <span aria-hidden="true" className="flex w-4 flex-col gap-1">
                <span
                  className={`h-0.5 w-full bg-current transition ${menuOpen ? 'translate-y-1.5 rotate-45' : ''}`}
                />
                <span
                  className={`h-0.5 w-full bg-current transition ${menuOpen ? 'opacity-0' : ''}`}
                />
                <span
                  className={`h-0.5 w-full bg-current transition ${menuOpen ? '-translate-y-1.5 -rotate-45' : ''}`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={`absolute right-4 top-full mt-2 w-[calc(100%-2rem)] max-w-sm rounded-md border border-white/10 bg-graphite/95 p-2 shadow-card backdrop-blur-xl transition duration-200 xl:hidden ${
          menuOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        {mobileSections.map((section, index) => {
          const links = section.links.map((link) => {
            const isCurrent =
              pathname === link.href ||
              (link.href !== '/' && pathname.startsWith(link.href));

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`block rounded-sm px-4 py-3 text-sm font-semibold hover:bg-white/[0.06] ${
                  isCurrent ? 'text-lime' : 'text-white/75'
                }`}
              >
                {link.label}
              </Link>
            );
          });

          if (section.label) {
            return (
              <details
                key={section.label}
                className="group border-t border-white/[0.06] pt-1 first:border-0"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-sm px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 hover:bg-white/[0.06] [&::-webkit-details-marker]:hidden">
                  {section.label}
                  <span className="h-1.5 w-1.5 rotate-45 border-b border-r border-current transition-transform group-open:-rotate-[135deg]" />
                </summary>
                <div className="pb-1 pl-2">{links}</div>
              </details>
            );
          }

          return (
            <div
              key={`section-${index}`}
              className={index > 0 ? 'mt-1 border-t border-white/[0.06] pt-1' : ''}
            >
              {links}
            </div>
          );
        })}
        <Link
          href="/register"
          onClick={() => setMenuOpen(false)}
          className="chamfer-sm group mt-2 flex min-h-11 items-center justify-between bg-lime px-4 py-3 font-display text-sm font-bold uppercase tracking-[0.08em] text-ink"
        >
          Register
          <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </nav>
    </header>
  );
}
