import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'LPS | Liga de Pilotos Simulados', description: 'Competición virtual de automovilismo. Calendario, inscripciones, ranking y resultados.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }
