import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    if (!payload || !['inscripcion', 'denuncia'].includes(payload.type) || !payload.data || typeof payload.data !== 'object') {
      return NextResponse.json({ ok: false, message: 'Datos del formulario inválidos.' }, { status: 400 });
    }
    // Basic payload size guard and honeypot field.
    if (JSON.stringify(payload).length > 20000) return NextResponse.json({ ok: false, message: 'El formulario es demasiado grande.' }, { status: 413 });
    if (payload.data.website) return NextResponse.json({ ok: true, message: 'Solicitud recibida correctamente.' });
    const webhook = process.env.SHEETS_WEBHOOK_URL;
    const token = process.env.SHEETS_SHARED_SECRET;
    if (!webhook || !token) return NextResponse.json({ ok: false, message: 'Las inscripciones todavía no están habilitadas. Contactá a la organización.' }, { status: 503 });
    const response = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'submit', type: payload.type, data: payload.data, secret: token }),
      cache: 'no-store',
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.ok) return NextResponse.json({ ok: false, message: result?.message || 'No se pudo guardar la solicitud. Intentá nuevamente más tarde.' }, { status: 502 });
    return NextResponse.json({ ok: true, message: '¡Solicitud recibida! Tus datos quedaron registrados para revisión de la organización.' });
  } catch {
    return NextResponse.json({ ok: false, message: 'No se pudo procesar el formulario.' }, { status: 400 });
  }
}
