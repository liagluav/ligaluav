import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';

async function sendToSheets(payload: Record<string, unknown>) {
  const webhook = process.env.SHEETS_WEBHOOK_URL;
  const token = process.env.SHEETS_SHARED_SECRET;
  if (!webhook || !token) throw new Error('Falta configurar SHEETS_WEBHOOK_URL o SHEETS_SHARED_SECRET en Vercel.');
  const response = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...payload, secret: token }), cache: 'no-store' });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) throw new Error(result?.message || 'Google Sheets no respondió correctamente.');
  return result;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, message: 'No autorizado.' }, { status: 401 });
  try {
    const result = await sendToSheets({ action: 'list' });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : 'Error consultando las inscripciones.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, message: 'No autorizado.' }, { status: 401 });
  try {
    const { rowNumber, status } = await request.json();
    if (!Number.isInteger(rowNumber) || rowNumber < 2 || !['Pendiente', 'Aprobado', 'Rechazado'].includes(status)) return NextResponse.json({ ok: false, message: 'Datos de actualización inválidos.' }, { status: 400 });
    const result = await sendToSheets({ action: 'updateStatus', rowNumber, status });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : 'No se pudo actualizar el estado.' }, { status: 503 });
  }
}
