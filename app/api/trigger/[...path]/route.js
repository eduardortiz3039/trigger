
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { Webhook } from 'standardwebhooks';
import { execute, validPayment } from '../../../../lib/engine.mjs';

export const runtime = 'nodejs';

// ==========================================
// CONFIGURACIÓN GENERAL
// ==========================================

const json = (x, status = 200) =>
  Response.json(x, {
    status,
    headers: {
      'Cache-Control': 'no-store'
    }
  });

const env = () =>
  [
    'PEY_API_KEY',
    'PEY_WEBHOOK_SECRET',
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'LIVE_ADMIN_TOKEN'
  ].every(k => Boolean(process.env[k]?.trim()));

// ==========================================
// SUPABASE
// ==========================================

async function db(q, method = 'GET', body) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const baseUrl = process.env.SUPABASE_URL
    .trim()
    .replace(/\/rest\/v1\/?$/, '')
    .replace(/\/+$/, '');

  const r = await fetch(
    `${baseUrl}/rest/v1/trigger_payments${q}`,
    {
      method,
      headers: {
        apikey: key,
        ...(key.startsWith('sb_secret_')
          ? {}
          : { Authorization: `Bearer ${key}` }),
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store'
    }
  );

  if (!r.ok) {
    console.error('[SUPABASE] HTTP Status:', r.status);
    throw new Error('Error de almacenamiento');
  }

  return r.json();
}

// ==========================================
// AUTENTICACIÓN DEL OPERADOR
// ==========================================

function auth(req) {
  const a = Buffer.from(
    req.headers.get('authorization') || ''
  );

  const b = Buffer.from(
    'Bearer ' + process.env.LIVE_ADMIN_TOKEN.trim()
  );

  return (
    a.length === b.length &&
    timingSafeEqual(a, b)
  );
}

// ==========================================
// GET
// ==========================================

export async function GET(req, { params }) {
  try {
    const { path } = await params;

    if (path[0] === 'config') {
      return json({
        live: env()
      });
    }

    if (
      path[0] !== 'status' ||
      !env() ||
      !(/^[0-9a-f-]{36}$/i.test(path[1] || ''))
    ) {
      return json({
        error: 'No disponible'
      }, 404);
    }

    const [row] = await db(
      '?id=eq.' + path[1] + '&select=status,results'
    );

    return row
      ? json(row)
      : json({ error: 'No encontrado' }, 404);

  } catch (error) {
    console.error('[GET] Error:', error.name);

    return json({
      error: 'Error de servidor'
    }, 500);
  }
}

// ==========================================
// POST
// ==========================================

export async function POST(req, { params }) {
  try {
    const { path } = await params;

    if (!env()) {
      return json({
        error: 'Configura las variables LIVE'
      }, 503);
    }

    // ======================================
    // CREAR COBRO CODI
    // ======================================

    if (path[0] === 'create') {

      if (!auth(req)) {
        console.error('[AUTH] Token incorrecto');

        return json({
          error: 'Token de operador incorrecto'
        }, 401);
      }

      const b = await req.json();
      const cents = Math.round(Number(b.amount) * 100);

      if (
        !Number.isFinite(cents) ||
        cents < 1 ||
        cents > 100 ||
        !Array.isArray(b.actions) ||
        b.actions.length < 1 ||
        b.actions.length > 6 ||
        b.actions.some(
          x => !['license', 'content', 'experience'].includes(x)
        )
      ) {
        return json({
          error: 'Importe de $0.01 a $1 y 1–6 acciones válidas'
        }, 400);
      }

      const id = randomUUID();

      console.log('[TRIGGER] Creando transacción');
      console.log('[TRIGGER] Importe MXN:', cents / 100);

      // Registrar transacción en Supabase

      await db('', 'POST', {
        id,
        cents,
        actions: b.actions
      });

      console.log('[SUPABASE] Transacción registrada');

      // Solicitar QR a Pey

      const payload = {
        amount: cents / 100,
        concept: 'TRIGGER demo',
        expiration: 600,
        numRef: '0',
        generateImage: true,
        ...(process.env.PEY_BANK_ACCOUNT_ID ? {bankAccountId: process.env.PEY_BANK_ACCOUNT_ID} : {}),
        metadata: {
          triggerId: id
        }
      };

      console.log('[PEY] Solicitando QR');

      const r = await fetch(
        'https://api.pey.mx/codi/qr',
        {
          method: 'POST',
          headers: {
            Authorization:
              'Bearer ' + process.env.PEY_API_KEY.trim(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(20000)
        }
      );

      console.log('[PEY] HTTP Status:', r.status);

      let p;

      try {
        p = await r.json();
      } catch {
        console.error('[PEY] Respuesta no válida en JSON');

        return json({
          error: 'Pey devolvió una respuesta no válida'
        }, 502);
      }

      // Diagnóstico detallado de Pey

      if (!r.ok) {
        console.error('========== ERROR PEY ==========');
        console.error('HTTP Status:', r.status);
        console.error('Tipo:', p?.error?.type);
        console.error('Código:', p?.error?.code);
        console.error('Mensaje:', p?.error?.message);
        console.error('Request ID:', p?.error?.requestId);
        console.error('===============================');

        return json({
          error: 'Pey rechazó el cobro',
          requestId: p?.error?.requestId
        }, 502);
      }

      if (!p?.id) {
        console.error('[PEY] Respuesta sin identificador QR');
        console.error(
          '[PEY] Campos recibidos:',
          Object.keys(p || {})
        );

        return json({
          error: 'Pey no devolvió un identificador QR'
        }, 502);
      }

      // Actualizar registro en Supabase

      await db('?id=eq.' + id, 'PATCH', {
        qr_id: p.id
      });

      if (!p.qrImage) {
        console.error('[PEY] Respuesta sin imagen QR');

        return json({
          error: 'Pey no devolvió imagen QR'
        }, 502);
      }

      console.log('[TRIGGER] QR generado correctamente');

      return json({
        id,
        image: p.qrImage.startsWith('data:')
          ? p.qrImage
          : 'data:image/png;base64,' + p.qrImage
      });
    }

    // ======================================
    // WEBHOOK PEY
    // ======================================

    if (path[0] === 'webhook') {
      const raw = await req.text();

      let p;

      try {
        p = new Webhook(
          process.env.PEY_WEBHOOK_SECRET.trim()
        ).verify(
          raw,
          Object.fromEntries(req.headers)
        );

      } catch {
        console.error('[WEBHOOK] Firma inválida');

        return json({
          error: 'Firma inválida'
        }, 401);
      }

      console.log('[WEBHOOK] Evento recibido:', p.type);

      if (p.type !== 'codi.qr.payment_received') {
        return json({
          ok: true
        });
      }

      if (typeof p.codiQrId !== 'string') {
        return json({
          error: 'Evento inválido'
        }, 400);
      }

      const [row] = await db(
        '?qr_id=eq.' + encodeURIComponent(p.codiQrId)
      );

      if (!row) {
        console.error('[WEBHOOK] QR no registrado');

        return json({
          error: 'QR no registrado'
        }, 503);
      }

      if (!validPayment(p, row)) {
        console.error('[WEBHOOK] Pago no coincide');

        return json({
          error: 'Pago no coincide'
        }, 400);
      }

      if (row.status === 'paid') {
        return json({
          ok: true,
          duplicate: true
        });
      }

      const results = execute(row.actions, row.id);

      await db(
        '?id=eq.' + row.id + '&status=eq.pending',
        'PATCH',
        {
          status: 'paid',
          transaction_id: p.transactionId,
          results
        }
      );

      console.log('[TRIGGER] Pago confirmado');
      console.log('[TRIGGER] Acciones ejecutadas');

      return json({
        ok: true
      });
    }

    return json({
      error: 'No encontrado'
    }, 404);

  } catch (error) {
    console.error('[TRIGGER] Error:', error.name);

    return json({
      error: 'Error de servidor'
    }, 500);
  }
}

