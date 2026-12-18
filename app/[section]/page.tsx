import LeagueSite from '@/components/LeagueSite';
const allowed = ['inscripciones','ranking','resultados','calendario','comisario'];
export default async function SectionPage({ params }: { params: Promise<{section:string}> }) { const {section} = await params; return <LeagueSite section={allowed.includes(section)?section:'inicio'}/>; }
