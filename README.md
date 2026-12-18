# LUAV — Liga Uruguaya de Automovilismo Virtual

Proyecto independiente de LUAV, preparado para desplegar en Vercel. Incluye la web pública, el formulario de inscripciones, el panel privado de administración y la integración con Google Sheets.

## Funcionalidades
- Web pública: Inicio, Inscripciones, Ranking & Safety, Resultados, Calendario y Comisario Deportivo.
- Inscripciones y denuncias guardadas en Google Sheets.
- Panel privado en `/admin` para consultar, buscar, filtrar y aprobar/rechazar pilotos.
- Sesión administrativa firmada en servidor mediante cookie HttpOnly.

## 1. Crear la planilla de Google
1. Creá una planilla nueva en Google Sheets, por ejemplo `LUAV - Gestión de pilotos`.
2. Copiá el ID de la planilla desde su URL: el texto entre `/d/` y `/edit`.
3. En la planilla, abrí **Extensiones → Apps Script**.
4. Copiá el contenido de `scripts/google-apps-script.gs` y pegalo en el editor. Guardá el proyecto.
5. En Apps Script, abrí **Configuración del proyecto → Propiedades del script** y agregá:
   - `SPREADSHEET_ID`: el ID de tu planilla.
   - `LUAV_SHARED_SECRET`: una clave aleatoria larga (mínimo 32 caracteres). Usá el mismo valor en Vercel como `SHEETS_SHARED_SECRET`.
6. En Apps Script, elegí **Implementar → Nueva implementación → Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**. El endpoint valida una clave compartida que solo se envía desde el servidor de LUAV; nunca se expone en el navegador.
7. Implementá y copiá la URL terminada en `/exec`.

La primera inscripción creará automáticamente las pestañas `Inscripciones` y `Denuncias` con sus encabezados. Las inscripciones empiezan con estado `Pendiente`.

## 2. Configurar variables en Vercel
En el proyecto de Vercel: **Settings → Environment Variables**. Agregá estas cuatro variables para Production (y Preview si vas a probar allí):

| Variable | Valor |
|---|---|
| `SHEETS_WEBHOOK_URL` | URL `/exec` de la Aplicación web de Apps Script |
| `SHEETS_SHARED_SECRET` | La misma clave `LUAV_SHARED_SECRET` configurada en Apps Script |
| `ADMIN_PASSWORD` | Una contraseña fuerte y exclusiva para el panel de LUAV |
| `ADMIN_SESSION_SECRET` | Otra clave aleatoria, distinta, de al menos 32 caracteres |

Después de guardar las variables, hacé un **Redeploy** para que Next.js las tome.

## 3. Acceder al panel privado
- Abrí `https://TU-DOMINIO/admin`.
- Ingresá la contraseña definida en `ADMIN_PASSWORD`.
- El panel consulta las inscripciones en Sheets y permite filtrarlas por estado, buscarlas y cambiar su estado a `Pendiente`, `Aprobado` o `Rechazado`.
- La sesión dura 8 horas y se guarda en una cookie HttpOnly; la contraseña no se envía a Google Sheets.

No compartas `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` ni `SHEETS_SHARED_SECRET`. No pongas estas claves en archivos del frontend ni las subas a GitHub. Si alguna se expone, reemplazala y actualizá las variables correspondientes.

## 4. Probar antes de abrir las inscripciones
1. Configurá primero Apps Script y las variables de Vercel.
2. Hacé una inscripción de prueba con datos ficticios.
3. Confirmá que aparece como una fila nueva en la pestaña `Inscripciones` con estado `Pendiente`.
4. Entrá a `/admin`, aprobá la solicitud de prueba y verificá que el estado cambie en Sheets.
5. Eliminá la fila de prueba antes de abrir el formulario al público.

## Desarrollo local
Requisitos: Node.js 20.9 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Completá las variables de `.env.local` para probar el guardado real. Abrí `http://localhost:3000`.

## Publicación
Subí los cambios a GitHub y Vercel generará un nuevo despliegue si el repositorio está conectado. La ruta `/admin` no aparece en el menú público y sus APIs verifican la sesión en servidor.

## Contenido
Los registros de ranking y calendario de ejemplo deben ser sustituidos por información oficial antes de presentar esos apartados como resultados reales.
