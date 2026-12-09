# TRIGGER v0.2 — MVP
## Inicio (Mac, Windows o Linux)
Instala Node.js 22 y VS Code. Abre esta carpeta en VS Code, abre Terminal y ejecuta:

    npm install
    npm run dev

Abre http://localhost:3000. Publica un flujo y prueba el modo simulado. También puedes abrir public/studio.html directamente para la demo local.

## LIVE (no habilitado por defecto)
1. Revoca la clave previamente expuesta. Genera otra vinculada a tu cuenta CoDi activa.
2. Crea un proyecto Supabase. En SQL Editor ejecuta supabase/schema.sql.
3. Copia .env.example a .env.local. Configura PEY_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (solo servidor), LIVE_ADMIN_TOKEN (secreto aleatorio largo, diferente de la API key) y PEY_WEBHOOK_SECRET (secreto de firma que proporciona Pey).
4. Sube el código a GitHub sin archivos .env.local. Importa el repositorio en Vercel y configura esas cinco variables en Settings > Environment Variables. Nunca uses NEXT_PUBLIC para ellas.
5. Configura en Pey el webhook HTTPS https://TU-DOMINIO/api/trigger/webhook y el evento codi.qr.payment_received. Redeploy tras configurar el secreto.
6. Prueba con $0.01 MXN, genera QR usando el token de operador, paga una sola vez y comprueba la confirmación. El QR puede aceptar varios pagos hasta expirar; TRIGGER solo ejecuta una vez por QR y no realiza devoluciones.

## Alcance y limitaciones
Editor y monitor locales, acciones de demostración (no licencias comerciales ni entrega de archivos protegidos). LIVE guarda cobros y resultados en Supabase, consulta estado cada 2 s, verifica firmas Standard Webhooks y hace transición atómica pendiente→pagado. Acciones LIVE son resultados predefinidos; textos personalizados solo afectan demo. No hay publicación compartida persistente de flujos, cuentas multiusuario ni autenticación completa. LIVE limitado al operador y $1 por QR. No expongas el token de operador al público. Antes de producción: revisar límites de solicitudes, conciliación de pagos repetidos, pruebas de concurrencia y seguridad. No se probó con dinero real ni se verificó despliegue.

Docs: https://docs.pey.mx/docs/api/create-qr/ ; https://docs.pey.mx/docs/webhooks/codi/qr/ ; https://docs.pey.mx/docs/webhooks/introduction/

Pruebas unitarias: npm test

## v0.3 — prototipo adaptativo
La página principal permite editar una necesidad, tres alternativas y compromisos simulados. El motor elige la primera alternativa viable y asigna aportaciones por orden. Los datos del plan se guardan localmente; aceptación y pagos simulados no persisten. No hay invitaciones reales, cuentas de usuarios, automatización por fecha ni conexión entre el nuevo flujo y CoDi. El editor original sigue en /studio.html y su API se conserva. Ejecutar npm ci, npm test y npm run dev. No publicar credenciales. Para probar CoDi usar credenciales nuevas en .env.local y esperar habilitación de Pey.
