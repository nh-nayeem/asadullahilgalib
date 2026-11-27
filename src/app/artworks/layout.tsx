import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Artworks',
  description: 'Artworks and graphic design by Asadullahil Galib, filmmaker and visual storyteller.',
  alternates: { canonical: '/artworks' },
  openGraph: { title: 'Artworks | Asadullahil Galib', description: 'Artworks and graphic design by Asadullahil Galib, filmmaker and visual storyteller.', url: '/artworks' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
