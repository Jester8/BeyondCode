'use client';

import '@fontsource-variable/space-grotesk';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const PHRASE = 'What happens after the code.';
const TYPE_MS = 60;
const DELETE_MS = 28;
const HOLD_MS = 2600;
const PAUSE_MS = 450;
const START_DELAY_MS = 1300;

/** Looping typewriter line for the home hero. */
export function AfterCodeTyper() {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setTimeout(() => setStarted(true), START_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !started) return;
    let delay = deleting ? DELETE_MS : TYPE_MS;
    if (!deleting && count === PHRASE.length) delay = HOLD_MS;
    if (deleting && count === 0) delay = PAUSE_MS;

    const id = window.setTimeout(() => {
      if (!deleting && count === PHRASE.length) setDeleting(true);
      else if (deleting && count === 0) setDeleting(false);
      else setCount((value) => value + (deleting ? -1 : 1));
    }, delay);
    return () => window.clearTimeout(id);
  }, [count, deleting, reduceMotion, started]);

  const shown = reduceMotion ? PHRASE : PHRASE.slice(0, count);
  const afterIndex = PHRASE.indexOf('after the code');

  return (
    <p className="mt-6 min-h-[2.25rem] font-['Space_Grotesk_Variable',sans-serif] text-xl font-bold tracking-tight sm:min-h-[2.75rem] sm:text-3xl">
      <span className="sr-only">{PHRASE}</span>
      <span aria-hidden="true">
        <span className="text-white/80">{shown.slice(0, afterIndex)}</span>
        <span className="text-lime">{shown.slice(afterIndex)}</span>
        <span className="ml-1 inline-block h-[0.9em] w-[0.12em] translate-y-[0.12em] animate-pulse bg-lime" />
      </span>
    </p>
  );
}
