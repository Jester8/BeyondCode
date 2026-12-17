'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ButtonLink, Container, Eyebrow, eventDetails } from '@/components/site';

/** 10:00 WAT (09:00 UTC) on Saturday 3 April 2027. */
const EVENT_START = Date.UTC(2027, 3, 3, 9, 0, 0);

type Remaining = { days: number; hours: number; minutes: number; seconds: number };

function getRemaining(now: number): Remaining {
  const diff = Math.max(0, EVENT_START - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

function useRemaining() {
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  useEffect(() => {
    const tick = () => setRemaining(getRemaining(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return remaining;
}

/** A single digit that rolls up when its value changes. */
function RollingDigit({ value }: { value: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="absolute inset-0 text-center"
          initial={reduceMotion ? false : { y: '-100%', opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={reduceMotion ? undefined : { y: '100%', opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const units = [
  { key: 'days', label: 'Days', accent: 'bg-lime', pad: 3 },
  { key: 'hours', label: 'Hours', accent: 'bg-tangerine', pad: 2 },
  { key: 'minutes', label: 'Minutes', accent: 'bg-violet', pad: 2 },
  { key: 'seconds', label: 'Seconds', accent: 'bg-white', pad: 2 },
] as const;

export function CountdownSection() {
  const remaining = useRemaining();
  const reduceMotion = useReducedMotion();
  const live = remaining !== null && Object.values(remaining).every((v) => v === 0);

  return (
    <section
      aria-labelledby="countdown-heading"
      className="relative isolate overflow-hidden bg-ink py-16 text-white sm:py-24"
    >
      <div aria-hidden="true" className="brand-aurora absolute -inset-[10%] -z-10 opacity-70" />
      <div aria-hidden="true" className="tech-grid absolute inset-0 -z-10" />

      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Eyebrow tone="lime">Countdown</Eyebrow>
            <h2
              id="countdown-heading"
              className="mt-4 text-[2rem] font-bold leading-[1] tracking-[-0.01em] text-white sm:text-[3.4rem]"
            >
              {live ? 'We are live.' : 'The room opens in'}
            </h2>
          </motion.div>
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/55 sm:text-xs">
            <span className="h-1.5 w-1.5 animate-pulse bg-lime" aria-hidden="true" />
            {eventDetails.shortDate} · 10:00 WAT
          </p>
        </div>

        <div
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          role="timer"
          aria-live="off"
          aria-label={
            remaining
              ? `${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes and ${remaining.seconds} seconds until Beyond Code`
              : 'Countdown to Beyond Code'
          }
        >
          {units.map((unit, index) => {
            const value = remaining
              ? String(remaining[unit.key]).padStart(unit.pad, '0')
              : '-'.repeat(unit.pad);
            return (
              <motion.div
                key={unit.key}
                initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.1 + index * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
                className="group relative overflow-hidden rounded-md border border-white/10 bg-white/[0.035] p-5 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-7"
                aria-hidden="true"
              >
                <span className={`block h-[3px] w-10 transition-all duration-500 group-hover:w-20 ${unit.accent}`} />
                <p className="mt-6 font-display text-[3.4rem] font-bold leading-none tabular-nums text-white sm:text-[5.5rem]">
                  {Array.from(value).map((digit, i) => (
                    <RollingDigit key={`${unit.key}-${i}`} value={digit} />
                  ))}
                </p>
                <div className="mt-5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/50 sm:text-xs">
                  <span>{unit.label}</span>
                  <span className="text-white/25">[0{index + 1}]</span>
                </div>
                {unit.key === 'seconds' && remaining && !live && (
                  <motion.span
                    key={remaining.minutes}
                    className="absolute inset-x-0 bottom-0 block h-[3px] origin-left bg-lime"
                    initial={{ scaleX: (60 - remaining.seconds) / 60 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: reduceMotion ? 0 : remaining.seconds, ease: 'linear' }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.5 }}
          className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-8"
        >
          <p className="max-w-xl text-white/65">
            {eventDetails.date} · {eventDetails.time} · {eventDetails.venue}. Seats
            are limited, so save yours before the clock runs out.
          </p>
          <ButtonLink href="/register">Reserve your seat</ButtonLink>
        </motion.div>
      </Container>
    </section>
  );
}
