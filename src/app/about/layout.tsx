import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Biography, education, skills, experience and awards of Asadullahil Galib, award-winning Bangladeshi filmmaker and founder of Post Baksho.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About | Asadullahil Galib', description: 'Biography, education, skills, experience and awards of Asadullahil Galib, award-winning Bangladeshi filmmaker and founder of Post Baksho.', url: '/about' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
