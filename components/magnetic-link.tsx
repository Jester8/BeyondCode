'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import Link from 'next/link';
import type { PointerEvent, ReactNode } from 'react';

type MagneticLinkProps = {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  fullWidth?: boolean;
  onDark?: boolean;
};

export function MagneticLink({
  href,
  children,
  secondary = false,
  fullWidth = false,
  onDark = false,
}: MagneticLinkProps) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });

  function moveWithPointer(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left - bounds.width / 2) * 0.16;
    const vertical = (event.clientY - bounds.top - bounds.height / 2) * 0.16;
    x.set(Math.max(-7, Math.min(7, horizontal)));
    y.set(Math.max(-7, Math.min(7, vertical)));
  }

  function resetPosition() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      className={`inline-flex ${fullWidth ? 'w-full' : ''}`}
      style={reduceMotion ? undefined : { x, y }}
      onPointerMove={moveWithPointer}
      onPointerLeave={resetPosition}
    >
      <Link
        href={href}
        className={`group inline-flex grow items-center justify-center gap-2.5 font-display font-bold uppercase transition duration-300 ${
          secondary
            ? `rounded-sm border ${
                onDark
                  ? 'border-white/30 bg-white/[0.03] text-white hover:border-white hover:bg-white hover:text-ink'
                  : 'border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white'
              }`
            : 'chamfer-sm bg-lime text-ink hover:bg-[#a9e01a]'
        } ${
          fullWidth
            ? 'min-h-11 w-full whitespace-nowrap px-2 text-[11px] tracking-[0.06em] sm:min-h-12 sm:px-6 sm:text-sm'
            : 'min-h-12 px-6 text-sm tracking-[0.08em]'
        }`}
      >
        {children}
        <span
          aria-hidden="true"
          className="font-mono text-base leading-none transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
      </Link>
    </motion.div>
  );
}
