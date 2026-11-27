import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Asadullahil Galib for film, cinematography, commercial and collaboration inquiries.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact | Asadullahil Galib', description: 'Get in touch with Asadullahil Galib for film, cinematography, commercial and collaboration inquiries.', url: '/contact' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
