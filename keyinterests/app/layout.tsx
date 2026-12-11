import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KeyInterests — Convierte tus intereses en ingresos',
  description: 'Descubre oportunidades de negocio personalizadas con inteligencia artificial.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
