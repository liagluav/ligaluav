import LeagueSite from '@/components/LeagueSite';
const allowed = ['inscripciones','ranking','resultados','calendario','comisario'];
export default function SectionPage({ params }: { params: {section:string} }) { const {section} = params; return <LeagueSite section={allowed.includes(section)?section:'inicio'}/>; }
