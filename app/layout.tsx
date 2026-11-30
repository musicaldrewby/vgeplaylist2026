import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Grizzly Holiday Playlist 2026',
  description: 'Holiday favorites from the teachers of Vista Grande Elementary.',
  icons: { icon: '/assets/favicon.svg' }
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
