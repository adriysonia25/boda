# Web de boda — versión 4

Abre index.html en tu navegador. Prueba DEMO2027. El modo demo no guarda datos. Boda: sábado 25 de septiembre de 2027 a las 13:00 (hora peninsular), ceremonia y banquete en Hotel Arva Santiago. Sin autobús. Número de invitados pendiente. La columna bus se conserva internamente por compatibilidad y se guarda como no.

## Publicar gratis
Crea un repositorio público en GitHub y sube index.html, style.css, app.js e invitacion.webp. En Settings > Pages, selecciona Deploy from a branch, main y / (root). No subas datos personales ni códigos al repositorio.

## Activar confirmaciones reales
1. Crea una hoja privada de Google Sheets, pestaña Invitados. Encabezados A:G: token, id, nombre, asistencia, alergias, bus, actualizado.
2. Genera un token por familia con Python: `python -c "import secrets; print(secrets.token_hex(32))"`. Repite el token en cada miembro de la familia; asigna un ID único por persona (texto). No publiques los tokens.
3. En Extensiones > Apps Script pega Code.gs. En configuración del proyecto, propiedades del script, añade SHEET_ID con el ID de la hoja (entre /d/ y /edit en su URL).
4. Implementar > Nueva implementación > Aplicación web. Ejecutar como tú; acceso Cualquier persona (incluidos anónimos). Si tu cuenta no permite acceso anónimo, usa una cuenta personal compatible. Autoriza los permisos. Copia la URL /exec.
5. Pega la URL en API de app.js y vuelve a publicar. Prueba desde una ventana privada con una invitación de prueba. Verifica que un código inválido falla, que no se pueden añadir invitados y que las respuestas se guardan y modifican correctamente. La integración remota no ha sido probada; si el navegador bloquea CORS o la cuenta exige iniciar sesión, habrá que adaptar el despliegue.
6. Envía enlaces como https://usuario.github.io/boda/#invitacion=TOKEN o entrega los códigos por privado. Cualquiera con el código puede responder por esa familia; no es verificación de identidad. Revoca códigos sustituyéndolos en la hoja. Mantén la hoja privada, limita acceso a datos de alergias y elimínalos cuando ya no sean necesarios. Informa a los invitados del uso de los datos. El servicio está sujeto a cuotas gratuitas y no tiene protección avanzada frente a abuso.

## V3: gestión privada
Tras configurar SHEET_ID, ejecuta prepararGestion desde el editor. Añade una fila por persona autorizada (incluidos acompañantes e hijos); escribe un identificador de grupo común en H. Deja A y B vacías para nuevos invitados. Configura WEB_URL con la dirección pública de GitHub Pages y ejecuta generarEnlaces. No cambies grupos de invitaciones ya enviadas sin revisar y revocar sus códigos. La pestaña Estadísticas se actualiza con las respuestas. Ejecuta prepararRestaurante antes de exportar: copia únicamente esa pestaña a un nuevo archivo de Sheets y descarga ese archivo como Microsoft Excel (.xlsx). Nunca compartas el libro original ni sus códigos. Los acompañantes sin nombre pueden figurar como plazas autorizadas con un nombre provisional.

## QR privados gratuitos
En un CSV local con encabezados grupo,enlace copia las columnas H:I de las invitaciones. Instala `python -m pip install 'qrcode[pil]'` y ejecuta `python generar_qr.py invitaciones.csv`. Los PNG se generan localmente sin enviar los enlaces a terceros. No publiques el CSV ni los PNG en GitHub. Para publicar solo sube index.html, style.css, app.js e invitacion.webp.

La dirección exacta del hotel sigue pendiente de verificar. El enlace de mapas es una búsqueda, no una dirección verificada. Las funciones de Apps Script requieren despliegue y pruebas reales.

## V5
Diseño editorial y versión de tinta transparente de la invitación. El original se conserva.

## V6
Diseño editorial inspirado en los ejemplos de Planning Wedding; texto de bienvenida provisional. Se mantiene la configuración de Apps Script y el modo demo.

## V7
Publica los cinco HTML, style.css, app.js e invitacion-tinta.png. No publiques los datos privados. Música: usa DEMO2027 para probar sin guardar; con API configurada se crean pestañas Canciones y Votos, privadas, con un voto por canción e invitación. Actualiza el despliegue de Apps Script. Historia y alojamiento pendientes de datos reales.
