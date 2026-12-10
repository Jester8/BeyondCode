'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  glyphAccents,
  logoGlyphs,
  logoViewBox,
  type LogoGlyph,
} from '@/components/brand-logo';
import { ButtonLink, Container, eventDetails } from '@/components/site';

/** 11:00 WAT on Saturday 3 April 2027. */
const EVENT_START = Date.UTC(2027, 3, 3, 10, 0, 0);

const glyphOrder: LogoGlyph[] = ['b', 'e', 'y', 'o', 'n', 'd', 'arrow', 'c', 'd2', 'e2'];
const glyphOffsets: Partial<Record<LogoGlyph, [number, number]>> = {
  y: [0, -90],
  c: [0, 90],
  arrow: [-90, 90],
  o: [0, -60],
};

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const diff = Math.max(0, EVENT_START - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

function AnimatedLogo() {
  const reduceMotion = useReducedMotion();
  return (
    <svg
      viewBox={logoViewBox}
      role="img"
      aria-label="Beyond Code"
      className="h-auto w-full max-w-[720px] overflow-visible"
    >
      {glyphOrder.map((glyph, index) => {
        const [dx, dy] = glyphOffsets[glyph] ?? [0, 40];
        return (
          <motion.path
            key={glyph}
            d={logoGlyphs[glyph]}
            fill={glyphAccents[glyph] ?? '#FFFFFF'}
            fillRule="evenodd"
            initial={reduceMotion ? false : { opacity: 0, x: dx, y: dy }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.15 + index * 0.06,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          />
        );
      })}
    </svg>
  );
}

function Sticker({
  children,
  className,
  delay,
  rotate,
}: {
  children: React.ReactNode;
  className: string;
  delay: number;
  rotate: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.6, rotate: 0 }}
      animate={{ opacity: 1, scale: 1, rotate }}
      transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay, ease: 'backOut' }}
      className={`absolute hidden px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] shadow-[0_10px_30px_rgba(0,0,0,0.35)] lg:block ${className}`}
    >
      {children}
    </motion.span>
  );
}

export function HeroStage() {
  const countdown = useCountdown();
  const reduceMotion = useReducedMotion();
  const pad = (value: number) => String(value).padStart(2, '0');

  return (
    <section className="relative isolate overflow-hidden bg-ink pb-0 pt-28 text-white sm:pt-36">
      <div aria-hidden="true" className="brand-aurora absolute -inset-[10%] -z-10" />
      <div aria-hidden="true" className="tech-grid absolute inset-0 -z-10" />
      <div aria-hidden="true" className="scanline absolute inset-x-0 top-0 -z-10 h-40" />

      <Container className="relative flex flex-col items-center text-center">
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-white/75 backdrop-blur"
        >
          <span className="h-1.5 w-1.5 animate-pulse bg-lime" aria-hidden="true" />
          Beyond Code 2027 · Edition 01
        </motion.p>

        <div className="relative mt-10 w-full max-w-[720px] sm:mt-12">
          <h1 className="sr-only">Beyond Code: The Business of Tech</h1>
          <AnimatedLogo />
          <Sticker className="-left-28 top-2 bg-lime text-ink" rotate={-7} delay={1.0}>
            {eventDetails.shortDate}
          </Sticker>
          <Sticker className="-right-24 top-10 bg-tangerine text-white" rotate={6} delay={1.15}>
            Ibadan · NG
          </Sticker>
          <Sticker className="-right-32 bottom-4 bg-white text-ink" rotate={-4} delay={1.3}>
            11:00 — 15:00
          </Sticker>
        </div>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.85 }}
          className="mt-10 font-display text-2xl font-bold uppercase tracking-[0.04em] sm:text-4xl"
        >
          The <span className="brand-gradient-text">Business</span> of Tech
        </motion.p>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 1.05 }}
          className="cursor-blink mt-5 max-w-2xl font-mono text-sm leading-relaxed text-white/65 sm:text-base"
        >
          <span className="text-lime">&gt;</span> everything that happens after the code
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 1.2 }}
          className="mt-9 grid w-full max-w-[380px] grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-none sm:gap-3"
        >
          <ButtonLink href="/register" fullWidth>
            Reserve your seat
          </ButtonLink>
          <ButtonLink href="/programme" secondary fullWidth onDark>
            The programme
          </ButtonLink>
        </motion.div>
      </Container>

      <div className="relative mt-16 border-t border-white/10 bg-ink/70 backdrop-blur sm:mt-20">
        <Container className="grid grid-cols-2 gap-px md:grid-cols-4">
          {[
            ['Date', eventDetails.date],
            ['Venue', eventDetails.venue],
            ['Time', eventDetails.time],
          ].map(([label, value], index) => (
            <div
              key={label}
              className={`py-5 ${index === 2 ? 'hidden md:block' : ''} md:border-r md:border-white/10 md:px-6 md:first:pl-0`}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                {label}
              </p>
              <p className="mt-1.5 text-sm font-bold text-white sm:text-base">{value}</p>
            </div>
          ))}
          <div className="col-span-2 border-t border-white/10 py-5 md:col-span-1 md:border-t-0 md:px-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
              T-minus
            </p>
            <p
              className="mt-1.5 font-mono text-sm font-medium tabular-nums text-white sm:text-base"
              aria-live="off"
            >
              {countdown
                ? `${countdown.days}d ${pad(countdown.hours)}h ${pad(countdown.minutes)}m ${pad(countdown.seconds)}s`
                : '—'}
            </p>
          </div>
        </Container>
      </div>
    </section>
  );
}
