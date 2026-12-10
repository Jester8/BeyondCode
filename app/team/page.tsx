import Image from 'next/image';
import Link from 'next/link';
import { Container, EventCta, PageIntro } from '@/components/site';

export const metadata = {
  title: 'Meet the Team',
  description: 'Meet the people bringing Beyond Code 2027 together.',
};

type TeamMember = {
  name: string;
  role: string;
  category: string;
  image?: string;
  bio?: string;
  href?: string;
  mark?: string;
  accent: string;
};

const teamMembers: TeamMember[] = [
  {
    name: 'Olusanya Samuel',
    role: 'Convener, Beyond Code',
    category: 'Convener',
    image: '/assets/sam-web.jpg',
    bio: 'Ibadan-based full-stack developer building responsive web and mobile products, with a focus on clean architecture, user experience and performance.',
    href: '/speakers/olusanya-samuel',
    accent: 'bg-[#6536D8]',
  },
  {
    name: 'Abimbola Babatunde',
    role: 'Operations Lead',
    category: 'Operations',
    image: '/assets/abimbola-babatunde.png',
    bio: 'Communications professional and partnerships manager who leads content, editorial production and opportunity curation at APVA.',
    href: '/team/abimbola-babatunde',
    accent: 'bg-[#FFB7D5]',
  },
  {
    name: 'Aboderin Daniel',
    role: 'Partnerships Lead',
    category: 'Partnerships',
    bio: 'Leads partnerships for Beyond Code.',
    mark: '01',
    accent: 'bg-[#FF6547]',
  },
  {
    name: 'Meet the team soon',
    role: 'The people bringing Beyond Code 2027 together.',
    category: 'Coming soon',
    mark: '02',
    accent: 'bg-[#C7C9F5]',
  },
  {
    name: 'More team members soon',
    role: 'Stay tuned for the next introduction.',
    category: 'Coming soon',
    mark: '03',
    accent: 'bg-[#94CD01]',
  },
  {
    name: 'New faces, soon',
    role: 'More details will be shared shortly.',
    category: 'Coming soon',
    mark: '04',
    accent: 'bg-[#F4AD36]',
  },
];

const teamLeads: TeamMember[] = [
  {
    name: 'Enoch Antony',
    role: 'Team Lead, Media',
    category: 'Media',
    image: '/assets/tony.png',
    bio: 'Visual designer and creative strategist specializing in brand identity and multi-brand visual assets.',
    href: '/team/enoch-antony',
    accent: 'bg-[#222222]',
  },
  {
    name: 'Victory Adedunmola Oni',
    role: 'Team Lead, Protocol',
    category: 'Protocol',
    image: '/assets/adedu.png',
    bio: 'Entrepreneur and Creative Director of VA BAKEHOUSE, passionate about collaboration and purposeful leadership.',
    href: '/team/adedunmola-victory',
    accent: 'bg-[#242733]',
  },
];

function TeamCard({ member }: { member: TeamMember }) {
  const card = (
    <article className="group grid min-h-[260px] h-full grid-cols-[0.82fr_1.18fr] overflow-hidden border border-white/10 bg-white/[0.04] transition-transform duration-300 hover:-translate-y-1">
      <div className={`relative min-h-full overflow-hidden ${member.accent}`}>
        {member.image ? (
          <Image
            src={member.image}
            alt={member.name}
            fill
            sizes="(max-width: 767px) 38vw, 180px"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <span className="absolute -right-5 -top-4 select-none text-[9rem] font-extrabold leading-none tracking-[-0.12em] text-ink/10 sm:text-[12rem]">
              {member.mark}
            </span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center p-3 sm:p-5">
        <span className="w-fit bg-lime px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.12em] text-ink sm:px-3 sm:text-[10px]">
          {member.category}
        </span>
        <h3 className="mt-3 text-base font-extrabold leading-tight tracking-tight text-white sm:text-xl">
          {member.name}
        </h3>
        <p className="mt-1 text-[10px] font-bold leading-relaxed text-lime sm:text-xs">
          {member.role}
        </p>
        <p className="mt-2 line-clamp-5 text-[10px] leading-relaxed text-white/65 sm:text-xs">
          {member.bio ?? 'More team details coming soon.'}
        </p>
      </div>
    </article>
  );

  return member.href ? (
    <Link
      href={member.href}
      aria-label={`View profile of ${member.name}`}
      className="block w-[min(88vw,440px)] shrink-0 snap-start focus-visible:outline-white"
    >
      {card}
    </Link>
  ) : (
    <div className="w-[min(88vw,440px)] shrink-0 snap-start">{card}</div>
  );
}

export default function TeamPage() {
  return (
    <main id="main-content">
      <PageIntro
        eyebrow="The people behind Beyond Code"
        title="Meet the team."
        description="Bringing the tech community together takes a team who care about what happens beyond the code."
      />

      <section className="overflow-hidden bg-ink py-16 text-white sm:py-24">
        <Container>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-lime">
            The people behind Beyond Code
          </p>
          <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-[1.02] tracking-[-0.01em] text-white sm:text-6xl">
            Meet the team bringing the room together.
          </h2>
          <p className="sr-only">
            Beyond Code team: {teamMembers.map((member) => member.name).join(', ')}.
          </p>
          <div
            aria-label="Beyond Code team"
            role="region"
            tabIndex={0}
            className="team-marquee mt-10 snap-x snap-mandatory touch-pan-x pb-4"
          >
            <div className="team-marquee-track" aria-hidden="true">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 items-stretch gap-5 px-2"
                >
                  {teamMembers.map((member) => (
                    <TeamCard key={`${copy}-${member.name}`} member={member} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="overflow-hidden bg-ink py-16 text-white sm:py-24">
        <Container>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-lime">
            Team Leads
          </p>
          <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-[1.02] tracking-[-0.01em] text-white sm:text-5xl">
            Meet the team leads.
          </h2>
          <p className="sr-only">
            Team leads: {teamLeads.map((member) => member.name).join(', ')}.
          </p>
          <div
            aria-label="Beyond Code team leads"
            role="region"
            tabIndex={0}
            className="team-marquee mt-10 snap-x snap-mandatory touch-pan-x pb-4"
          >
            <div className="team-marquee-track" aria-hidden="true">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 items-stretch gap-5 px-2"
                >
                  {teamLeads.map((member) => (
                    <TeamCard key={`${copy}-${member.name}`} member={member} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <EventCta />
    </main>
  );
}
