import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Works',
  description: 'Filmography, commercial work and video content directed and shot by filmmaker Asadullahil Galib, including the award-winning short film Joar.',
  alternates: { canonical: '/works' },
  openGraph: { title: 'Works | Asadullahil Galib', description: 'Filmography, commercial work and video content directed and shot by filmmaker Asadullahil Galib, including the award-winning short film Joar.', url: '/works' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
