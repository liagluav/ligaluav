import { NextResponse } from 'next/server';
export async function POST(request: Request) {
  try {
    const payload = await request.json();
    if (!payload || !['inscripcion','denuncia'].includes(payload.type)) return NextResponse.json({ok:false,message:'Tipo de formulario inválido.'},{status:400});
    const webhook = process.env.SHEETS_WEBHOOK_URL;
    if (!webhook) return NextResponse.json({ok:false,message:'El formulario está en modo demostración. Configurá SHEETS_WEBHOOK_URL para recibir envíos.'},{status:503});
    const response = await fetch(webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if (!response.ok) return NextResponse.json({ok:false,message:'No se pudo enviar. Intentá nuevamente más tarde.'},{status:502});
    return NextResponse.json({ok:true,message:'Envío recibido correctamente.'});
  } catch { return NextResponse.json({ok:false,message:'No se pudo procesar el formulario.'},{status:400}); }
}
