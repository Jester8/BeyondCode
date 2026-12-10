import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { KineticTitle } from '@/components/kinetic-title';
import { AfterCodeTyper } from '@/components/after-code-typer';
import { CountdownSection } from '@/components/countdown-section';
import { ArrowUpRightIcon } from '@/components/icons';
import { MerchBundleFeature } from '@/components/merch-bundle-feature';
import { merchProducts } from '@/components/merch-products';
import { PartnerOpportunityCarousel } from '@/components/partner-opportunity-carousel';
import { programmeSessions, sessionTones } from '@/components/programme-sessions';
import { SessionFlipCard } from '@/components/session-flip-card';
import { SpeakerRoster } from '@/components/speaker-roster';
import { ConversationFlipCard } from '@/components/conversation-flip-card';
import {
  ButtonLink,
  Container,
  EventCta,
  FeatureCard,
  SectionHeading,
} from '@/components/site';

const reasons = [
  ['01', 'Real numbers', 'Users, naira, weeks and mistakes. Specifics are what you take home.'],
  ['02', 'Honest feedback', 'Live audits, a live build and a panel show what works while you watch.'],
  ['03', 'The Ask Board', 'Bring one ask and one offer. Meet people who can help with yours.'],
  ['04', 'Games and demos', 'Breakout games and a demo corner keep the conversation going.'],
];

export default function HomePage() {
  return (
    <main id="main-content">
      <section className="home-hero relative flex min-h-[680px] items-center justify-center overflow-hidden bg-ink px-0 pb-16 pt-[118px] text-center text-white sm:px-8 sm:pt-[165px]">
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src="/assets/business-of-tech-event.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-contain object-center opacity-65 sm:object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/55 to-ink/90" />
        </div>
        <Container className="relative z-10 flex flex-col items-center">
          <KineticTitle />
          <AfterCodeTyper />
          <div className="mt-6 hidden flex-wrap justify-center gap-2 sm:flex">
            {['Saturday 3 April 2027', '11:00am – 3:00pm', 'Ibadan, Oyo State'].map(
              (detail, index) => (
                <span
                  key={detail}
                  className={`rounded-md px-4 py-2 text-[11px] font-extrabold uppercase tracking-wide text-ink sm:text-sm ${
                    index === 0
                      ? 'bg-lime'
                      : index === 1
                        ? 'bg-tangerine text-white'
                        : 'bg-white'
                  }`}
                >
                  {detail}
                </span>
              ),
            )}
          </div>
          <p className="hero-entrance-delayed mt-7 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
            Everything that happens after the code. A day for tech professionals
            to trade real numbers, honest feedback and useful introductions.
          </p>
          <div className="hero-entrance-delayed mt-8 grid w-full max-w-[360px] grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-none sm:gap-3">
            <ButtonLink href="/register" fullWidth>
              Reserve your seat
            </ButtonLink>
            <ButtonLink href="/programme" secondary fullWidth onDark>
              Explore the programme
            </ButtonLink>
          </div>
        </Container>
      </section>

      <CountdownSection />

      <section className="relative overflow-hidden py-16 sm:py-28">
        <div aria-hidden="true" className="tech-grid-light absolute inset-0 [mask-image:linear-gradient(180deg,#000,transparent_70%)]" />
        <Container className="relative grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <Reveal>
              <SectionHeading eyebrow="01 — What is Beyond Code">
                Code is half the job. The rest is business.
              </SectionHeading>
            </Reveal>
            <Reveal delay={80}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-black/60 sm:text-lg">
                Beyond Code is a one-day gathering for developers, designers,
                founders and operators who want to understand markets, price
                their work, earn trust and sell what they build, with real
                numbers and honest conversations.
              </p>
            </Reveal>
            <div className="mt-10 grid grid-cols-3 border-y border-line">
              {[
                ['04', 'Hours'],
                ['04', 'Sessions'],
                ['05', 'Guest voices'],
              ].map(([number, label], index) => (
                <Reveal key={label} delay={index * 60}>
                  <div className={`py-6 ${index > 0 ? 'border-l border-line pl-5 sm:pl-8' : ''}`}>
                    <p className="font-display text-4xl font-bold text-ink sm:text-6xl">
                      {number}
                    </p>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-black/50 sm:text-xs">
                      {label}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={120}>
            <figure className="bracket-frame relative aspect-[1.53] overflow-hidden rounded-md bg-violet">
              <Image
                src="/assets/brand/poster-binoculars.png"
                alt="Beyond Code poster: hands holding binoculars behind the Beyond Code wordmark"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-0 left-0 bg-ink px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
                fig.01 — look beyond the code
              </figcaption>
            </figure>
          </Reveal>
        </Container>
      </section>
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-end">
            <Reveal>
              <SectionHeading eyebrow="02 — Inside the room">
                Come for the insight. Leave with people in your corner.
              </SectionHeading>
            </Reveal>
            <Reveal>
              <p className="max-w-xl text-base leading-relaxed text-black/60 sm:ml-auto sm:text-lg">
                Small-room energy, honest work sessions and introductions that
                can continue long after the event. Bring one ask, one offer and
                an open mind.
              </p>
            </Reveal>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-[1.2fr_0.8fr]">
            <Reveal>
              <figure className="bracket-frame group relative min-h-[300px] overflow-hidden rounded-md bg-paper sm:min-h-[390px]">
                <Image
                  src="/assets/workshop-collaboration.jpg"
                  alt="Technology professionals collaborating around a laptop"
                  fill
                  sizes="(max-width: 768px) 100vw, 58vw"
                  className="object-cover grayscale-[35%] transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20 text-white sm:p-8 sm:pt-24">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                    [01] Learn by doing
                  </span>
                  <p className="mt-2 max-w-md font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">
                    Ideas get sharper when you work through them together.
                  </p>
                </figcaption>
              </figure>
            </Reveal>
            <Reveal delay={90}>
              <figure className="bracket-frame group relative min-h-[300px] overflow-hidden rounded-md bg-paper sm:min-h-[390px]">
                <Image
                  src="/assets/event-networking.jpg"
                  alt="Attendees meeting and sharing ideas during a technology event"
                  fill
                  sizes="(max-width: 768px) 100vw, 38vw"
                  className="object-cover grayscale-[35%] transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20 text-white">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                    [02] Meet your people
                  </span>
                  <p className="mt-2 font-display text-2xl font-bold uppercase leading-tight">
                    Make the introduction that opens the next door.
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-white py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionHeading eyebrow="03 — The programme">
              Four sessions, one honest conversation.
            </SectionHeading>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {programmeSessions.map((session, index) => (
              <Reveal key={session.title} delay={index * 70}>
                <SessionFlipCard
                  number={`0${index + 1}`}
                  label={session.label}
                  title={session.title}
                  summary={session.summary}
                  description={session.description}
                  tone={sessionTones[index]}
                  showHint={false}
                />
              </Reveal>
            ))}
          </div>
          <Link
            href="/programme"
            className="mt-7 inline-flex min-h-11 items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-violet transition hover:gap-3"
          >
            See the full programme <ArrowUpRightIcon />
          </Link>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <Reveal>
              <SectionHeading eyebrow="04 — Why attend">
                Built to get people talking.
              </SectionHeading>
            </Reveal>
            <Link
              href="/about#why"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-violet transition hover:text-tangerine"
            >
              Why people come <ArrowUpRightIcon />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map(([number, title, copy], index) => (
              <Reveal key={number} delay={index * 70}>
                <FeatureCard
                  number={number}
                  title={title}
                  accent={(['violet', 'tangerine', 'lime', 'violet'] as const)[index]}
                >
                  {copy}
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-ink py-16 text-white sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <Reveal>
              <SectionHeading eyebrow="05 — Speakers" onDark>
                Meet the people behind the ideas.
              </SectionHeading>
            </Reveal>
            <Link
              href="/speakers"
              className="group inline-flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:text-lime"
            >
              View all speakers
              <span className="grid h-10 w-10 place-items-center rounded-sm border border-white/30 transition group-hover:border-lime">
                <ArrowUpRightIcon />
              </span>
            </Link>
          </div>
          <div className="mt-10">
            <SpeakerRoster />
          </div>
        </Container>
      </section>

      <section className="border-t border-white/10 bg-ink py-16 text-white sm:py-24">
        <Container className="grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-12">
          <Reveal>
            <SectionHeading eyebrow="06 — Conversations" onDark>
              Beyond Code Conversations with Sam.
            </SectionHeading>
            <p className="mt-5 max-w-xl leading-relaxed text-white/65 sm:text-lg">
              What to expect: candid conversations on tech news, the people
              behind the code, real wins and losses, building with AI, selling
              to Nigerians, and business and ethics.
            </p>
            <a
              href="https://www.youtube.com/@Olusanyasam"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-lime transition hover:text-white"
            >
              Visit the YouTube channel <ArrowUpRightIcon />
            </a>
          </Reveal>
          <Reveal delay={90}>
            <div className="mx-auto w-full max-w-[420px]">
              <ConversationFlipCard
                frontSrc="/assets/beyondcc.jpeg"
                frontAlt="Beyond Code Conversations with Sam flyer featuring the six conversation topics"
                backSrc="/assets/beyondcode.jpeg"
                backAlt="Beyond Code Conversations with Sam podcast artwork"
              />
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-paper py-16 sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <SectionHeading eyebrow="07 — Merch">
                A little piece of the room.
              </SectionHeading>
              <p className="mt-4 max-w-xl leading-relaxed text-black/60">
                Choose a color on any product page and order directly through
                WhatsApp.
              </p>
            </Reveal>
            <ButtonLink href="/merch">Explore the merch</ButtonLink>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {merchProducts.map((product) => (
              <Link
                key={product.name}
                href={`/merch/${product.slug}`}
                  aria-label={`Order Beyond Code ${product.name}; choose a color`}
                className="group overflow-hidden rounded-md border border-line bg-white transition hover:-translate-y-1 hover:border-ink/25"
              >
                <div className="relative aspect-[1.2] overflow-hidden bg-paper sm:aspect-[1.47]">
                  <Image
                    src={product.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className={
                      product.imageFit === 'contain'
                        ? 'object-contain p-2 sm:p-3'
                        : 'object-cover transition-transform duration-700 group-hover:scale-[1.04]'
                    }
                  />
                </div>
                <div className="p-3 sm:p-5">
                  <h3 className="text-sm font-extrabold text-ink sm:text-lg">
                    {product.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-black/60 sm:text-sm">
                    {product.price}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-violet sm:text-xs">
                    Order now
                    <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <MerchBundleFeature className="mt-5" />
        </Container>
      </section>

      <section id="sponsors" className="bg-ink py-16 text-white sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <SectionHeading eyebrow="08 — Sponsors & partners" onDark>
                Open ways to be part of the room.
              </SectionHeading>
              <p className="mt-4 max-w-2xl leading-relaxed text-white/60">
                Meet our partners making the events possible.
              </p>
            </Reveal>
          </div>
          <div className="mt-8">
            <PartnerOpportunityCarousel dark />
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <div className="relative overflow-hidden rounded-md border border-line bg-white px-7 py-12 sm:px-14 sm:py-16">
          <div aria-hidden="true" className="tech-grid-light absolute inset-0 [mask-image:linear-gradient(90deg,transparent,#000)]" />
          <div className="relative z-10 grid items-end gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <SectionHeading eyebrow="Get involved">
                Sponsor. Partner. Be a part.
              </SectionHeading>
              <p className="mt-4 text-black/60">
                Help shape an event for the people building Nigeria’s
                technology community.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/partners">Explore opportunities</ButtonLink>
              <ButtonLink
                href="mailto:samuelolu407@gmail.com?subject=Beyond%20Code%20partnership"
                secondary
              >
                Talk to the team
              </ButtonLink>
            </div>
          </div>
          </div>
        </Container>
      </section>

      <EventCta />
    </main>
  );
}
