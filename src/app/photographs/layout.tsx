import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Photographs',
  description: 'Photography portfolio of Asadullahil Galib — moments of people, place and culture captured through the lens.',
  alternates: { canonical: '/photographs' },
  openGraph: { title: 'Photographs | Asadullahil Galib', description: 'Photography portfolio of Asadullahil Galib — moments of people, place and culture captured through the lens.', url: '/photographs' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
