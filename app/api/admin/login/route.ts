import { NextResponse } from 'next/server';
import { createAdminSession, COOKIE_NAME } from '@/lib/admin-auth';
import { timingSafeEqual } from 'node:crypto';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected || typeof password !== 'string') return NextResponse.json({ ok: false, message: 'El acceso administrativo no está configurado.' }, { status: 503 });
    const a = Buffer.from(password);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ ok: false, message: 'Contraseña incorrecta.' }, { status: 401 });
    const session = createAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(COOKIE_NAME, session.value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: session.maxAge });
    return response;
  } catch {
    return NextResponse.json({ ok: false, message: 'No se pudo iniciar sesión.' }, { status: 400 });
  }
}
