import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon } from '@/components/icons';
import { Container, PageIntro } from '@/components/site';

export const metadata = {
  title: 'Enoch Antony | Meet the Team',
  description:
    'Meet Enoch Antony, Team Lead, Media, Visual Designer and Creative Strategist at Beyond Code.',
};

export default function EnochAntonyPage() {
  return (
    <main id="main-content">
      <PageIntro
        eyebrow="Team Lead, Media"
        title="Enoch Antony."
        description="Visual Designer and Creative Strategist dedicated to the intersection of systems thinking and visual storytelling."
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
          <div className="grid items-center gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
            <div className="relative mx-auto aspect-[0.84] w-full max-w-sm overflow-hidden rounded-md bg-[#222222]">
              <Image
                src="/assets/tony.png"
                alt="Enoch Antony"
                fill
                priority
                sizes="(max-width: 768px) 90vw, 35vw"
                className="object-cover object-top"
              />
            </div>
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-violet">
                Beyond Code team
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.01em] text-ink sm:text-4xl">
                Systems thinking meets visual storytelling.
              </h2>
              <div className="mt-6 space-y-5 text-base leading-relaxed text-black/65">
                <p>
                  Enoch Antony is a Visual Designer and Creative Strategist
                  dedicated to the intersection of systems thinking and visual
                  storytelling.
                </p>
                <p>
                  Drawing from experience across agency environments, brand
                  leadership, and live event production, he specializes in
                  brand identity and multi-brand asset creation.
                </p>
                <p>
                  Having led creative execution for music brand Young Ancients
                  and built visual assets at XMinds Agency, he brings clarity,
                  discipline, and strategic intent to every visual challenge.
                </p>
                <p>At Beyond Code, he is Team Lead, Media.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
