# LUAV — Liga Uruguaya de Automovilismo Virtual

Proyecto independiente de LUAV (Liga Uruguaya de Automovilismo Virtual), preparado para desplegar en Vercel. Incluye identidad visual, contenidos, fotografías y enlaces oficiales de LUAV.

## Incluye
- Inicio y páginas: Inscripciones, Ranking & Safety, Resultados, Calendario y Comisario Deportivo.
- Navegación responsive, buscador de pilotos y formularios validados.
- API `/api/submit` preparada para reenviar inscripciones y denuncias a un webhook.
- Datos de ranking claramente marcados como DEMO; resultados y fechas pendientes de confirmación.

## Requisitos
Node.js 20.9 o superior y npm.

## Ejecutar en tu computadora
1. Descomprimí el ZIP.
2. Abrí una terminal dentro de la carpeta del proyecto.
3. Ejecutá `npm install`.
4. Ejecutá `npm run dev`.
5. Abrí http://localhost:3000.

## Publicar en Vercel
1. Subí todos los archivos a un repositorio nuevo de GitHub.
2. En Vercel elegí **Add New → Project** e importá ese repositorio.
3. Dejá Framework Preset en **Next.js** y presioná **Deploy**.
4. Cada cambio que subas a GitHub generará un nuevo despliegue.

## Formularios y Google Sheets
Los formularios NO guardan datos en una base de datos por defecto. La API necesita una URL de webhook que acepte POST JSON. En Vercel, abrí **Settings → Environment Variables** y agregá `SHEETS_WEBHOOK_URL` con la URL de tu integración. Después hacé un nuevo deploy.

El webhook recibirá un objeto con `type` (`inscripcion` o `denuncia`) y `data` (campos del formulario). Configurá tu Google Apps Script o servicio intermedio para guardar esos datos en Sheets. No publiques claves privadas en el frontend.

## Identidad y contenido
- La marca, los textos, los recursos gráficos y las redes sociales de este proyecto corresponden a LUAV.
- No se incluyen nombres, logotipos ni referencias textuales a otras ligas.

## Personalización
- Editá textos, navegación, imágenes y contenido en `components/LeagueSite.tsx`.
- Editá colores, tipografías y estilos en `app/globals.css`.
- Reemplazá los enlaces genéricos de Discord, Instagram y YouTube por los oficiales. Confirmá circuitos, fechas y horarios con la organización antes de publicarlos.
- Sustituí los registros ficticios del ranking y completá fechas/resultados antes de presentar la web como oficial.

## Imágenes
Se utilizan imágenes remotas de Unsplash como material ilustrativo. Para una publicación final, conviene descargarlas y alojarlas en `public/` o reemplazarlas por imágenes propias con permiso de uso.


## Identidad visual LUAV
- Logo oficial: `public/luav-logo.webp`
- Paleta: negro/navy, azul celeste (#298BC7 / #58B7E8), blanco y detalles dorados.


Ajustes posteriores:
- La sección de categoría muestra únicamente el título TURISMO LUAV CLASE 1 (sin el texto de Nueva Categoría 2027 ni la descripción de temporada).
- La imagen principal de portada utiliza una fotografía del Gol G2 aportada por la organización, en lugar de la imagen anterior.
- Las páginas interiores usan una fotografía de pista oscurecida como fondo para evitar el fondo negro plano y conservar la legibilidad.
