import type { Metadata, Viewport } from 'next';
import '@fontsource/sen/400.css';
import '@fontsource/sen/600.css';
import '@fontsource/sen/700.css';
import '@fontsource/sen/800.css';
import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './globals.css';
import { SiteFooter } from '@/components/site';
import { SiteHeader } from '@/components/site-header';
import { BackToTop } from '@/components/back-to-top';
import { CommunityInviteModal } from '@/components/community-invite-modal';
import { SiteLoader } from '@/components/site-loader';

export const metadata: Metadata = {
  title: {
    default: 'Beyond Code 2027 | The Business of Tech',
    template: '%s | Beyond Code 2027',
  },
  description:
    'Tech professionals come together to trade real numbers, honest feedback and useful introductions. Saturday 3 April 2027 in Ibadan, Nigeria.',
};

export const viewport: Viewport = {
  themeColor: '#07070A',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper font-sans antialiased">
        <SiteLoader />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:shadow-card"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <BackToTop />
        <CommunityInviteModal />
      </body>
    </html>
  );
}
