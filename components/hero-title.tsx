'use client';

import '@fontsource-variable/space-grotesk';
import { motion, useReducedMotion } from 'framer-motion';

const heroFont = "font-['Space_Grotesk_Variable',sans-serif]";

const lines = [
  { text: 'You’re good at tech.', className: 'text-white' },
  { text: 'Get paid like it.', className: 'text-lime' },
];

export function HeroTitle() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <motion.p
        className={`${heroFont} mt-7 text-base font-bold tracking-tight text-white/85 sm:text-xl`}
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
      >
        The Business of Tech
      </motion.p>
      <h1
        className={`${heroFont} normal-case mt-4 text-balance text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.98] tracking-[-0.05em]`}
      >
        {lines.map((line, index) => (
          <motion.span
            key={line.text}
            className={`block ${line.className}`}
            initial={reduceMotion ? false : { opacity: 0, y: '0.35em' }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              delay: reduceMotion ? 0 : 0.15 + index * 0.25,
              ease: 'easeOut',
            }}
          >
            {line.text}{' '}
          </motion.span>
        ))}
      </h1>
    </>
  );
}
