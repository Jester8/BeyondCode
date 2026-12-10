import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { ArrowLeftIcon } from '@/components/icons';
import {
  ButtonLink,
  Container,
  EventCta,
  FeatureCard,
} from '@/components/site';

export const metadata = {
  title: 'Emmanuel Tope',
  description:
    'Meet Emmanuel Tope, Ecosystem Builder at Toronet and speaker for The Build: Shipping Faster with AI at Beyond Code.',
};

export default function EmmanuelTopePage() {
  return (
    <main id="main-content">
      <section className="stage-panel relative overflow-hidden pb-14 pt-48 text-white sm:pb-20 sm:pt-52">
        <Container className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Link
              href="/speakers"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-white/80 transition hover:text-lime"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
              All speakers
            </Link>
            <p className="mt-7 font-mono text-xs font-medium uppercase tracking-[0.18em] text-lime">
              The Build: Shipping Faster with AI
            </p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[0.98] tracking-[-0.01em] text-white sm:text-7xl">
              Emmanuel
              <br />
              Tope
            </h1>
            <p className="mt-5 text-lg font-semibold text-white/65">
              Ecosystem Builder, Toronet · 5+ years of experience
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Emmanuel is an ecosystem builder and developer relations
              professional driving Web3 adoption, community growth and
              developer engagement across Africa.
            </p>
            <div className="mt-7">
              <ButtonLink href="/register">Join us at Beyond Code</ButtonLink>
            </div>
          </div>
          <Reveal className="relative mx-auto aspect-[0.8] w-full max-w-sm overflow-hidden rounded-md bg-white shadow-card">
            <Image
              src="/assets/emmanuel-tope.jpg"
              alt="Emmanuel Tope"
              fill
              priority
              sizes="(max-width: 1024px) 80vw, 34vw"
              className="object-cover object-top"
            />
          </Reveal>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <Reveal>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-violet">
              At a glance
            </p>
          </Reveal>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Role', 'Ecosystem Builder, Toronet'],
              ['Experience', '5+ years'],
              ['Session', 'Shipping Faster with AI'],
              ['Focus', 'Web3, RWAs & DevRel'],
            ].map(([title, copy], index) => (
              <Reveal key={title} delay={index * 60}>
                <FeatureCard number={title} title={copy}>
                  Emmanuel brings ecosystem and developer experience to
                  Beyond Code.
                </FeatureCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-paper py-16 sm:py-24">
        <Container className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <Reveal>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-violet">
              About Emmanuel
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.01em] text-ink sm:text-5xl">
              Turning innovation into real-world impact.
            </h2>
          </Reveal>
          <Reveal>
            <div className="space-y-5 text-base leading-relaxed text-black/65 sm:text-lg">
              <p>
                Emmanuel Tope is an ecosystem builder and developer relations
                professional with over five years of experience driving Web3
                adoption, community growth, and developer engagement across
                Africa. He currently serves as the Ecosystem Builder at
                Toronet and has contributed to blockchain ecosystems including
                HAQQ, ISLM, Ekolance, techFiesta, Filecoin Nigeria, Ethereum
                Nigeria, and the Solana East Africa Hub.
              </p>
              <p>
                He is also a contributor to NodeBridge Africa, an initiative
                focused on empowering Africans to run blockchain nodes and
                strengthen decentralized infrastructure.
              </p>
              <p>
                Emmanuel is currently pursuing an MBA at Miva Open University.
                His interests span blockchain innovation, Real-World Assets
                (RWAs), financial inclusion, and building technology
                ecosystems that translate innovation into real-world impact.
              </p>
              <p>
                At Beyond Code, Emmanuel leads The Build: Shipping Faster with
                AI, building a working feature live with AI tools and showing
                where AI saves hours, where it gets things wrong, and how to
                build for local conditions.
              </p>
            </div>
          </Reveal>
        </Container>
        <Container className="mt-8 flex flex-wrap gap-2">
          {[
            'Ecosystem building',
            'Developer relations',
            'Blockchain and Web3',
            'Real-World Assets',
            'Financial inclusion',
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-black/65"
            >
              {tag}
            </span>
          ))}
        </Container>
      </section>
      <EventCta />
    </main>
  );
}
