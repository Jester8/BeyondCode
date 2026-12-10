import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon } from '@/components/icons';
import { Container, PageIntro } from '@/components/site';

export const metadata = {
  title: 'Victory Adedunmola Oni | Meet the Team',
  description:
    'Meet Victory Adedunmola Oni, Team Lead, Protocol, entrepreneur and Creative Director of VA BAKEHOUSE.',
};

export default function AdedunmolaVictoryPage() {
  return (
    <main id="main-content">
      <PageIntro
        eyebrow="Team Lead, Protocol"
        title="Victory Adedunmola Oni."
        description="Entrepreneur, creative professional and passionate leader."
      />

      <section className="py-10 sm:py-16">
        <Container>
          <Link
            href="/team"
            className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-ink transition hover:text-black/60"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
            Back to the team
          </Link>
          <article className="grid min-h-72 overflow-hidden rounded-md bg-ink text-white md:grid-cols-[0.8fr_1.2fr]">
            <div className="relative min-h-60 overflow-hidden bg-[#242733] md:min-h-full">
              <Image
                src="/assets/adedu.png"
                alt="Victory Adedunmola Oni"
                fill
                priority
                sizes="(max-width: 768px) 90vw, 35vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-lime">
                Beyond Code team
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.01em] sm:text-4xl">
                Victory Adedunmola Oni
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-white/70 sm:text-base">
                <p>
                  Victory Adedunmola Oni is an entrepreneur, creative
                  professional and passionate leader. She is the founder and
                  Creative Director of VA BAKEHOUSE, a cakes and pastries
                  brand built on creativity, quality and excellence.
                </p>
                <p>
                  She is passionate about personal growth, building meaningful
                  relationships, fostering collaboration and pursuing
                  excellence in every area of life. She believes in purposeful
                  leadership and making positive contributions wherever she
                  serves.
                </p>
                <p>At Beyond Code, she is Team Lead, Protocol.</p>
              </div>
            </div>
          </article>
        </Container>
      </section>
    </main>
  );
}
