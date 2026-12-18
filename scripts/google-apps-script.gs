/**
 * LUAV — Google Apps Script para guardar inscripciones y denuncias.
 * 1) Crear una planilla de Google Sheets.
 * 2) Extensiones → Apps Script y pegar este archivo.
 * 3) En Configuración del proyecto → Propiedades del script, crear:
 *      SPREADSHEET_ID = ID de la planilla
 *      LUAV_SHARED_SECRET = el mismo valor de SHEETS_SHARED_SECRET en Vercel
 * 4) Implementar → Nueva implementación → Aplicación web.
 *    Ejecutar como: Yo. Quién tiene acceso: Cualquier persona.
 * 5) Copiar la URL /exec a SHEETS_WEBHOOK_URL en Vercel.
 */

const HEADERS = {
  inscripcion: ['Fecha de recepción', 'Nombre', 'Apellido', 'Localidad / Provincia', 'WhatsApp', 'Número de auto', 'Equipo', 'Vehículo', 'Steam ID', 'Discord', 'Diseño / skin', 'Estado'],
  denuncia: ['Fecha de recepción', 'Denunciante', 'Evento', 'Piloto involucrado', 'Vuelta o minuto', 'Sesión', 'Tipo de incidente', 'Descripción', 'Evidencia']
};

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const props = PropertiesService.getScriptProperties();
    const expected = props.getProperty('LUAV_SHARED_SECRET');
    if (!expected || body.secret !== expected) return json({ ok: false, message: 'No autorizado.' });

    const ssId = props.getProperty('SPREADSHEET_ID');
    if (!ssId) return json({ ok: false, message: 'Falta configurar SPREADSHEET_ID.' });
    const ss = SpreadsheetApp.openById(ssId);

    if (body.action === 'submit') {
      if (!['inscripcion', 'denuncia'].includes(body.type) || !body.data) return json({ ok: false, message: 'Formulario inválido.' });
      const sheet = getSheet(ss, body.type);
      const d = body.data;
      const values = body.type === 'inscripcion'
        ? [new Date(), safe(d.nombre), safe(d.apellido), safe(d.localidad), safe(d.whatsapp), safe(d.numero), safe(d.equipo), safe(d.vehiculo), safe(d.steam), safe(d.discord), safe(d.skin), 'Pendiente']
        : [new Date(), safe(d.denunciante), safe(d.evento), safe(d.involucrado), safe(d.vuelta), safe(d.sesion), safe(d.tipo), safe(d.descripcion), safe(d.evidencia)];
      sheet.appendRow(values);
      return json({ ok: true });
    }

    if (body.action === 'list') {
      const sheet = getSheet(ss, 'inscripcion');
      const rows = sheet.getDataRange().getValues();
      const items = rows.slice(1).map((r, index) => ({
        rowNumber: index + 2,
        receivedAt: r[0] instanceof Date ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss') : String(r[0] || ''),
        nombre: String(r[1] || ''), apellido: String(r[2] || ''), localidad: String(r[3] || ''), whatsapp: String(r[4] || ''),
        numero: String(r[5] || ''), equipo: String(r[6] || ''), vehiculo: String(r[7] || ''), steam: String(r[8] || ''),
        discord: String(r[9] || ''), skin: String(r[10] || ''), status: String(r[11] || 'Pendiente')
      })).reverse();
      return json({ ok: true, registrations: items });
    }

    if (body.action === 'updateStatus') {
      const row = Number(body.rowNumber);
      if (!Number.isInteger(row) || row < 2 || !['Pendiente', 'Aprobado', 'Rechazado'].includes(body.status)) return json({ ok: false, message: 'Actualización inválida.' });
      const sheet = getSheet(ss, 'inscripcion');
      if (row > sheet.getLastRow()) return json({ ok: false, message: 'La inscripción ya no existe.' });
      sheet.getRange(row, 12).setValue(body.status);
      return json({ ok: true });
    }

    return json({ ok: false, message: 'Acción desconocida.' });
  } catch (err) {
    return json({ ok: false, message: String(err && err.message ? err.message : err) });
  }
}

function getSheet(ss, type) {
  const name = type === 'inscripcion' ? 'Inscripciones' : 'Denuncias';
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS[type]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS[type].length).setFontWeight('bold');
  }
  return sheet;
}

function safe(value) {
  const text = String(value == null ? '' : value).trim().slice(0, 5000);
  return /^[=+@\-]/.test(text) ? "'" + text : text;
}

function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
