# TRIGGER v0.10

1. Ejecutar `supabase/shared.sql` en SQL Editor de Supabase. No modifica tablas anteriores.
2. Copiar `.env.local` de v0.9. `npm ci`, `npm test`, `npm run dev`.
3. Abrir `/shared`, crear una experiencia y copiar invitación. Abrir enlace en otro navegador o ventana privada, entrar con alias ficticio. Proponer calendario, aprobar como organizador y simular aportación. Actualización cada cuatro segundos.
4. `npm run build`, luego `npx vercel --prod` si pasa. Usar enlace de producción para otros dispositivos.

El modo local anterior permanece intacto. El modo compartido utiliza tokens de acceso guardados en el navegador, no cuentas recuperables. Los enlaces permiten incorporarse a cualquiera que los tenga (máximo 30 participantes). No compartir datos reales. Los miembros ven nombres y compromisos del grupo. Wallet compartida simplificada: saldo e ingreso hipotético privados, reiniciados al recargar; no se conectan bancos. CoDi / City permanece independiente, no se cobra en el calendario. No hay recordatorios automáticos. Pruebas unitarias no sustituyen pruebas de integración con Supabase.
