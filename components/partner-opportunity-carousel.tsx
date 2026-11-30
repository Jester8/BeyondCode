'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  partnerOpportunities,
  type PartnerOpportunity,
} from '@/components/partner-opportunities';

const confirmedPartners = [
  {
    name: 'Dave Adullam',
    role: 'Official media partner',
    src: '/assets/dave-adullam.png',
    width: 836,
    height: 502,
  },
  {
    name: 'ATC Africa',
    role: 'Community partner',
    src: '/assets/atc-africa.svg',
    width: 162,
    height: 64,
  },
];

export function PartnerLogoPlaceholder({
  opportunity,
  compact = false,
}: {
  opportunity: PartnerOpportunity;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative grid min-h-44 w-full shrink-0 place-items-center overflow-hidden bg-ink md:min-h-52 md:w-60 ${
        compact ? 'aspect-[1.25] md:aspect-auto' : 'aspect-[1.4] md:aspect-auto'
      }`}
    >
      <div className="relative grid h-20 w-20 place-items-center rounded-2xl border border-white/20 bg-white/[0.04] text-center text-white">
        <span className="text-[10px] font-extrabold uppercase leading-tight tracking-[0.14em]">
          Your
          <br />
          logo
          <br />
          here
        </span>
      </div>
      <span className="absolute bottom-5 left-5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/80">
        {opportunity.category}
      </span>
      <span className="absolute right-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink">
        Open
      </span>
    </div>
  );
}

export function PartnerOpportunityCarousel({
  opportunities = partnerOpportunities,
  dark = false,
}: {
  opportunities?: PartnerOpportunity[];
  dark?: boolean;
}) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeAtRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frameId = 0;
    let previousFrame = 0;
    let previousLoopWidth = 0;
    let autoScrollReady = false;

    const animate = (time: number) => {
      const carousel = carouselRef.current;
      if (carousel) {
        const loopWidth = carousel.scrollWidth / 2;
        if (loopWidth !== previousLoopWidth) {
          previousLoopWidth = loopWidth;
          autoScrollReady = loopWidth > carousel.clientWidth;
          carousel.scrollLeft = autoScrollReady ? loopWidth : 0;
        }

        if (
          autoScrollReady &&
          !pausedRef.current &&
          time >= resumeAtRef.current
        ) {
          const elapsed = previousFrame === 0 ? 0 : time - previousFrame;
          carousel.scrollLeft =
            carousel.scrollLeft <= 1
              ? loopWidth
              : Math.max(0, carousel.scrollLeft - elapsed * 0.024);
        }
      }

      previousFrame = time;
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const pauseForInteraction = () => {
    pausedRef.current = true;
  };
  const resumeAfterInteraction = () => {
    pausedRef.current = false;
    resumeAtRef.current = performance.now() + 1200;
  };

  if (opportunities.length === 0) return null;

  return (
    <div
      ref={carouselRef}
      aria-label="Beyond Code partners and opportunities; swipe horizontally to explore"
      aria-roledescription="carousel"
      role="region"
      tabIndex={0}
      className={`partners-carousel ${dark ? 'partners-carousel-dark' : ''}`}
      onPointerEnter={pauseForInteraction}
      onPointerLeave={resumeAfterInteraction}
      onPointerDown={pauseForInteraction}
      onPointerUp={resumeAfterInteraction}
      onPointerCancel={resumeAfterInteraction}
      onFocus={pauseForInteraction}
      onBlur={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          resumeAfterInteraction();
        }
      }}
      onWheel={(event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          event.currentTarget.scrollLeft += event.deltaY;
          resumeAtRef.current = performance.now() + 1200;
        }
      }}
    >
      <div className="partners-carousel-track py-3">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-6 pr-6"
          >
            <div className="flex h-24 w-[calc(100vw-3rem)] shrink-0 items-center justify-center gap-2 sm:h-44 sm:w-[36rem] sm:gap-6">
              {confirmedPartners.map((partner) => (
                <div
                  key={partner.name}
                  className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 sm:gap-2"
                >
                  <div className="relative h-12 w-24 sm:h-32 sm:w-56">
                    <Image
                      src={partner.src}
                      alt={
                        copy === 0 ? `${partner.name} — ${partner.role}` : ''
                      }
                      fill
                      sizes="(max-width: 640px) 96px, 224px"
                      className="object-contain"
                    />
                  </div>
                  <span
                    className={`text-center text-[8px] font-extrabold uppercase leading-tight tracking-[0.08em] sm:text-[10px] sm:tracking-[0.16em] ${
                      dark ? 'text-lime' : 'text-violet'
                    }`}
                  >
                    {partner.role}
                  </span>
                </div>
              ))}
            </div>
            {opportunities.map((opportunity) => (
              <Link
                key={opportunity.slug}
                href={`/partners/${opportunity.slug}`}
                tabIndex={copy === 1 ? -1 : undefined}
                className={`group flex h-44 w-72 shrink-0 flex-col items-center justify-center gap-2 px-5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
                  dark
                    ? 'text-white hover:text-lime'
                    : 'text-ink hover:text-violet'
                }`}
              >
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-[0.16em] ${
                    dark ? 'text-lime' : 'text-violet'
                  }`}
                >
                  Open opportunity
                </span>
                <span className="text-xl font-extrabold uppercase leading-tight tracking-[-0.03em]">
                  {opportunity.title}
                </span>
                <span
                  className={`text-xs font-semibold transition-colors ${
                    dark
                      ? 'text-white/55 group-hover:text-lime'
                      : 'text-black/50 group-hover:text-violet'
                  }`}
                >
                  View details
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PartnerOpportunityCarouselSkeleton({
  count = partnerOpportunities.length + 1,
}: {
  count?: number;
}) {
  return (
    <div
      className="flex gap-6 overflow-hidden"
      role="status"
      aria-label="Loading partner opportunities"
    >
      <span className="sr-only">Loading partner opportunities</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex h-44 w-72 shrink-0 items-center justify-center"
        >
          <div className="h-32 w-32 animate-pulse rounded-full bg-ink/10 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
