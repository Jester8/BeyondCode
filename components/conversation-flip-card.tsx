'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function ConversationFlipCard({
  frontSrc,
  frontAlt,
  backSrc,
  backAlt,
}: {
  frontSrc: string;
  frontAlt: string;
  backSrc: string;
  backAlt: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      aria-pressed={flipped}
      aria-label={`${flipped ? 'Show the first' : 'Flip to the second'} Beyond Code Conversations image`}
      onClick={() => setFlipped((value) => !value)}
      className="conversation-flip-card block w-full text-left"
    >
      <motion.span
        className="conversation-flip-inner"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.62,
          ease: [0.2, 0.7, 0.2, 1],
        }}
      >
        <span
          className="conversation-flip-face overflow-hidden rounded-2xl bg-ink sm:rounded-3xl"
          aria-hidden={flipped || undefined}
        >
          <Image
            src={frontSrc}
            alt={frontAlt}
            fill
            sizes="(max-width: 768px) 90vw, 40vw"
            className="object-cover"
          />
        </span>
        <span
          className="conversation-flip-face conversation-flip-back overflow-hidden rounded-2xl bg-ink sm:rounded-3xl"
          aria-hidden={!flipped || undefined}
        >
          <Image
            src={backSrc}
            alt={backAlt}
            fill
            sizes="(max-width: 768px) 90vw, 40vw"
            className="object-cover"
          />
        </span>
      </motion.span>
    </button>
  );
}
