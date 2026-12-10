import Link from 'next/link';
import Image from 'next/image';
import { MagneticLink } from '@/components/magnetic-link';

export const whatsappLink =
  'https://wa.me/2348059674789?text=Hi%20Sam%2C%20I%20would%20like%20to%20register%20for%20Beyond%20Code%202027.';

export const eventDetails = {
  date: 'Saturday 3 April 2027',
  shortDate: 'Sat 03.04.2027',
  time: '11:00am – 3:00pm',
  venue: 'Ibadan, Oyo State',
} as const;

export function Container({
  children,
  className = '',
  maxWidth = '6xl',
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: '3xl' | '6xl';
}) {
  return (
    <div
      className={`mx-auto w-full ${maxWidth === '3xl' ? 'max-w-3xl' : 'max-w-6xl'} px-5 sm:px-8 ${className}`}
    >
      {children}
    </div>
  );
}

/** Monospace section label, e.g. `// 01 — Inside the room`. */
export function Eyebrow({
  children,
  tone = 'violet',
}: {
  children: React.ReactNode;
  tone?: 'violet' | 'lime' | 'ink' | 'muted';
}) {
  const tones = {
    violet: 'text-violet',
    lime: 'text-lime',
    ink: 'text-ink',
    muted: 'text-current opacity-60',
  };
  return (
    <p
      className={`flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] sm:text-xs ${tones[tone]}`}
    >
      <span aria-hidden="true" className="opacity-60">
        //
      </span>
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  children,
  className = '',
  onDark = false,
}: {
  eyebrow: string;
  children: React.ReactNode;
  className?: string;
  onDark?: boolean;
}) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <Eyebrow tone={onDark ? 'lime' : 'violet'}>{eyebrow}</Eyebrow>
      <h2
        className={`mt-4 text-[2rem] font-bold leading-[1] tracking-[-0.01em] sm:text-[3.4rem] ${
          onDark ? 'text-white' : 'text-ink'
        }`}
      >
        {children}
      </h2>
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="stage-panel relative overflow-hidden pb-14 pt-36 text-white sm:pb-20 sm:pt-44">
      <Container className="relative z-10">
        <p className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
          <span className="h-1.5 w-1.5 animate-pulse bg-lime" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="mt-6 max-w-5xl text-balance text-[2.6rem] font-bold leading-[0.95] tracking-[-0.01em] text-white sm:text-6xl lg:text-[5.2rem]">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
          {description}
        </p>
        <dl className="mt-10 grid max-w-3xl grid-cols-1 gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-3">
          {[
            ['Date', eventDetails.date],
            ['Time', eventDetails.time],
            ['Venue', eventDetails.venue],
          ].map(([label, value]) => (
            <div key={label} className="bg-ink/80 px-4 py-3 backdrop-blur">
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                {label}
              </dt>
              <dd className="mt-1 text-sm font-bold text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  secondary = false,
  fullWidth = false,
  onDark = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
  fullWidth?: boolean;
  onDark?: boolean;
}) {
  return (
    <MagneticLink
      href={href}
      secondary={secondary}
      fullWidth={fullWidth}
      onDark={onDark}
    >
      {children}
    </MagneticLink>
  );
}

export function EventCta() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="stage-panel chamfer relative overflow-hidden px-7 py-12 text-white sm:px-14 sm:py-16">
          <div className="relative z-10 grid items-end gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <Eyebrow tone="lime">Save your seat</Eyebrow>
              <h2 className="mt-4 text-3xl font-bold leading-[1] tracking-[-0.01em] sm:text-5xl">
                One Saturday. Conversations that move you forward.
              </h2>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-white/55">
                {eventDetails.shortDate} · {eventDetails.venue}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/register">Register now</ButtonLink>
              <ButtonLink href={whatsappLink} secondary onDark>
                Message us
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

const footerLinks = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Events' },
  { href: '/about', label: 'About' },
  { href: '/programme', label: 'Programme' },
  { href: '/speakers', label: 'Speakers' },
  { href: '/team', label: 'Team' },
  { href: '/merch', label: 'Merch' },
  { href: '/partners', label: 'Partners' },
  { href: '/#sponsors', label: 'Sponsors' },
  { href: '/register', label: 'Register' },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="tech-grid absolute inset-0" />
      <Container className="relative grid gap-12 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-20">
        <div>
          <Link href="/" aria-label="Beyond Code home" className="block w-fit">
            <Image
              src="/assets/beyond-code-logo-white.png"
              alt="Beyond Code"
              width={180}
              height={80}
              className="h-12 w-auto sm:h-14"
            />
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">
            The business of tech: everything that happens after the code.
          </p>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
            {eventDetails.shortDate} — {eventDetails.venue}
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {footerLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-white"
            >
              <span className="font-mono text-[10px] text-white/25 transition group-hover:text-lime">
                →
              </span>
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
      <div className="relative border-t border-white/10">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
          <span>© 2027 Beyond Code</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-lime" aria-hidden="true" />
            Built in Nigeria
          </span>
        </Container>
      </div>
    </footer>
  );
}

export function FeatureCard({
  number,
  title,
  children,
  accent = 'violet',
  tone = 'paper',
}: {
  number: string;
  title: string;
  children: React.ReactNode;
  accent?: 'violet' | 'lime' | 'tangerine';
  tone?: 'paper' | 'violet' | 'tangerine' | 'lime' | 'ink';
}) {
  const accentBars = {
    violet: 'bg-violet',
    lime: 'bg-lime',
    tangerine: 'bg-tangerine',
  };
  const accentText = {
    violet: 'text-violet',
    lime: 'text-[#5f8a00]',
    tangerine: 'text-tangerine',
  };
  const surfaces = {
    paper: 'border-line bg-white text-ink hover:border-ink/25',
    violet: 'border-violet bg-violet text-white',
    tangerine: 'border-tangerine bg-tangerine text-white',
    lime: 'border-lime bg-lime text-ink',
    ink: 'border-white/10 bg-graphite text-white hover:border-white/25',
  };
  const numberColor =
    tone === 'paper'
      ? accentText[accent]
      : tone === 'lime'
        ? 'text-ink/60'
        : 'text-white/60';
  const copyColor =
    tone === 'paper'
      ? 'text-black/60'
      : tone === 'lime'
        ? 'text-ink/75'
        : 'text-white/70';

  return (
    <article
      className={`group relative h-full overflow-hidden rounded-md border p-6 transition-all duration-300 hover:-translate-y-1 sm:p-7 ${surfaces[tone]}`}
    >
      <span
        aria-hidden="true"
        className={`block h-[3px] w-10 transition-all duration-500 group-hover:w-20 ${
          tone === 'paper' ? accentBars[accent] : 'bg-current opacity-60'
        }`}
      />
      <span className={`mt-5 block font-mono text-xs font-medium uppercase tracking-[0.14em] ${numberColor}`}>
        [{number}]
      </span>
      <h3 className="mt-3 text-xl font-bold leading-tight tracking-[-0.005em]">
        {title}
      </h3>
      <p className={`mt-3 text-sm leading-relaxed ${copyColor}`}>{children}</p>
    </article>
  );
}
