# TRIGGER v0.4
1. En Supabase SQL Editor ejecuta supabase/plans.sql (no reemplaza schema.sql anterior).
2. Crea .env.local con SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY; conserva las demás variables de Pey si usas Studio. No compartas secretos.
3. npm ci; npm run dev. Abre localhost:3000.
4. Crea un plan y abre el enlace en otra ventana. Registra compromisos; la vista consulta cada 3 segundos. El organizador puede confirmar la alternativa recomendada.

Prototipo: enlace público por UUID, sin cuentas de usuario ni edición individual de compromisos, sin aceptación individual de la alternativa, sin cobros adaptativos. El token de organizador queda en el navegador. No introducir datos sensibles. Fecha informativa. Studio anterior conservado. Para compartir entre dispositivos, desplegar primero o usar IP local en la misma red (localhost no funciona en otro dispositivo). No se ha probado contra una instancia real de Supabase ni compilado Next.js en este entorno.
