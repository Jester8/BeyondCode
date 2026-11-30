export type PartnerOpportunity = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  tone: 'violet' | 'tangerine' | 'ink';
  role: string;
  contributions: string[];
  eventDay: string[];
  recognition: string[];
};

export const partnerOpportunities: PartnerOpportunity[] = [
  {
    slug: 'lead-sponsor',
    title: 'Lead sponsor',
    category: 'Sponsorship',
    summary: 'Help bring the whole Beyond Code experience to life.',
    tone: 'violet',
    role: 'Anchor support for the event, its production, and its reach.',
    contributions: [
      'Support the core production and delivery of the event.',
      'Help widen access for the people who will benefit from attending.',
      'Shape a useful, brand-led moment that fits the conference audience.',
    ],
    eventDay: [
      'A short welcome or introduction on the main stage.',
      'A branded presence in the main event space.',
      'A representative available for conversations and introductions.',
    ],
    recognition: [
      'Lead sponsor placement across event communications and venue signage.',
      'A dedicated sponsor profile on the Beyond Code website.',
      'Acknowledgement in the post-event recap and selected event content.',
    ],
  },
  {
    slug: 'technology-partner',
    title: 'Technology partner',
    category: 'Partnership',
    summary: 'Put useful tools and technology in the hands of builders.',
    tone: 'ink',
    role: 'Support practical demonstrations and the live technology experience.',
    contributions: [
      'Provide tools, software, devices, or technical expertise for a session.',
      'Help the live build and demo corner run smoothly.',
      'Offer a useful product experience that attendees can explore.',
    ],
    eventDay: [
      'Support the live build with tools or a technical representative.',
      'Host a focused product demo or hands-on station.',
      'Help resolve event-day technical needs within the agreed scope.',
    ],
    recognition: [
      'Technology partner credit on the event website and selected materials.',
      'Brand presence beside the supported demo or session.',
      'Mention in related event coverage and recap content.',
    ],
  },
];
