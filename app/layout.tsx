import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'LUAV | Liga Uruguaya de Automovilismo Virtual', description: 'Liga Uruguaya de Automovilismo Virtual. Inscripciones, ranking, calendario y resultados de simracing.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }
