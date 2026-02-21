import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'IR SaaS — Declaração de Imposto de Renda',
    template: '%s | IR SaaS',
  },
  description:
    'Plataforma completa para declaração de Imposto de Renda Pessoa Física e Jurídica. Simule, envie documentos e acompanhe sua declaração com suporte de contador.',
  keywords: ['imposto de renda', 'IRPF', 'IRPJ', 'declaração IR', 'contabilidade online'],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'IR SaaS',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
