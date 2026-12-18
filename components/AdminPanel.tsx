'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LockKeyhole, LogOut, RefreshCw, Search, Users, CheckCircle2, XCircle, Clock3 } from 'lucide-react';

type Registration = { rowNumber: number; receivedAt: string; nombre: string; apellido: string; localidad: string; whatsapp: string; numero: string; equipo: string; vehiculo: string; steam: string; discord: string; skin: string; status: 'Pendiente'|'Aprobado'|'Rechazado' };

export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [items, setItems] = useState<Registration[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const load = useCallback(async () => {
    setLoading(true); setMessage('');
    try {
      const response = await fetch('/api/admin/registrations', { cache: 'no-store' });
      const data = await response.json();
      if (response.status === 401) { setAuthenticated(false); setMessage(''); return; }
      if (!response.ok || !data.ok) throw new Error(data.message || 'No se pudieron cargar las inscripciones.');
      setItems(data.registrations || []); setAuthenticated(true);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Error cargando datos.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setMessage('');
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'No se pudo iniciar sesión.');
      setPassword(''); setAuthenticated(true); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Error de acceso.'); }
    finally { setLoading(false); }
  }

  async function updateStatus(rowNumber: number, status: Registration['status']) {
    setMessage('');
    try {
      const response = await fetch('/api/admin/registrations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rowNumber, status }) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'No se pudo actualizar.');
      setItems(current => current.map(item => item.rowNumber === rowNumber ? { ...item, status } : item));
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Error actualizando estado.'); }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false); setItems([]); setMessage('Sesión cerrada.');
  }

  const filtered = useMemo(() => items.filter(item => {
    const text = [item.nombre, item.apellido, item.whatsapp, item.numero, item.equipo, item.steam].join(' ').toLowerCase();
    return (filter === 'Todos' || item.status === filter) && text.includes(query.toLowerCase());
  }), [items, filter, query]);

  if (!authenticated) return <main className="admin-shell"><form className="admin-login panel" onSubmit={login}><div className="admin-icon"><LockKeyhole/></div><span className="eyebrow">ÁREA RESTRINGIDA</span><h1>ADMINISTRACIÓN <em>LUAV</em></h1><p>Ingresá la contraseña de administración para consultar las inscripciones.</p><label className="field">Contraseña<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label><button className="btn primary submit" disabled={loading}>{loading ? 'Verificando...' : 'Ingresar'}</button>{message && <p className="form-message">{message}</p>}</form></main>;

  const pending = items.filter(item => item.status === 'Pendiente').length;
  const approved = items.filter(item => item.status === 'Aprobado').length;
  return <main className="container page admin-page"><div className="admin-header"><div><span className="eyebrow">GESTIÓN DE PILOTOS</span><h1>INSCRIPCIONES <em>LUAV</em></h1><p>Revisá solicitudes y actualizá el estado de cada piloto.</p></div><div className="admin-actions"><button className="btn ghost" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> Actualizar</button><button className="btn ghost" onClick={() => void logout()}><LogOut size={15}/> Salir</button></div></div>
    <div className="admin-stats"><div className="panel"><Users/><b>{items.length}</b><span>TOTAL</span></div><div className="panel"><Clock3/><b>{pending}</b><span>PENDIENTES</span></div><div className="panel"><CheckCircle2/><b>{approved}</b><span>APROBADOS</span></div></div>
    <div className="table-toolbar"><div><b>REGISTRO DE PILOTOS</b><span>{filtered.length} solicitudes visibles</span></div><label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar piloto, equipo, auto..."/></label></div>
    <div className="admin-filters">{['Todos','Pendiente','Aprobado','Rechazado'].map(value => <button key={value} className={filter === value ? 'filter-active' : ''} onClick={() => setFilter(value)}>{value}</button>)}</div>
    {message && <p className="form-message">{message}</p>}
    <div className="table-wrap"><table className="admin-table"><thead><tr><th>FECHA</th><th>PILOTO / CONTACTO</th><th>AUTO / EQUIPO</th><th>STEAM / DISCORD</th><th>ESTADO</th><th>GESTIÓN</th></tr></thead><tbody>{filtered.map(item => <tr key={item.rowNumber}><td>{item.receivedAt}</td><td><b>{item.nombre} {item.apellido}</b><small>{item.localidad} · {item.whatsapp}</small></td><td>#{item.numero} · {item.vehiculo || 'Sin especificar'}<small>{item.equipo || 'Sin equipo'}</small></td><td>{item.steam}<small>{item.discord || 'Sin Discord'}</small></td><td><span className={`admin-status ${item.status.toLowerCase()}`}>{item.status}</span></td><td><div className="row-actions"><button title="Aprobar" onClick={() => void updateStatus(item.rowNumber, 'Aprobado')}><CheckCircle2 size={17}/></button><button title="Dejar pendiente" onClick={() => void updateStatus(item.rowNumber, 'Pendiente')}><Clock3 size={17}/></button><button title="Rechazar" onClick={() => void updateStatus(item.rowNumber, 'Rechazado')}><XCircle size={17}/></button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="empty">{loading ? 'Cargando...' : 'Todavía no hay inscripciones para mostrar.'}</p>}</div>
    <p className="privacy-note">Los datos se consultan directamente desde la planilla privada de LUAV. No compartas la contraseña administrativa.</p>
  </main>;
}
