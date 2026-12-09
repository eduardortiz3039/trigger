# TRIGGER v0.5 — integración inicial
- Planes personales: desglose simulado de aportaciones, sin cobros.
- /checkout: experiencia propia de $1, simulación o QR real con token del operador. No compartir el token.
- Conserva las tablas existentes y el webhook. Corrige acceso inválido a variable opcional PEY_BANK_ACCOUNT_ID.
- npm ci; npm test; npm run build; npm run dev.
- Restaurar .env.local con credenciales rotadas; no incluirlo en ZIP. Verificar variables Production en Vercel.
- Pendiente: activación Pey, prueba real de webhook, persistencia de sesión de checkout, consentimiento individual y control de idempotencia de creación de QR. No usar como checkout público comercial.
