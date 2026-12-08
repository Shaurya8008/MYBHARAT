import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { hashPassword } from './database.mjs';
import {
  advanceTransfer, createTransfer, ensure, expireTransfers, HttpError, recordObservation, updateUnit,
} from './workflow.mjs';

import { manageNetwork } from './operations.mjs';

const cookieName = 'sanjeevani_session';
const digest = (value) => createHash('sha256').update(value).digest('hex');
const userFields = 's.id,s.name,s.role,s.facility_id AS "facilityId",f.name AS "facilityName"';
const sessionCookie = (value, maxAge, secure) =>
  cookieName + '=' + value + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + maxAge + (secure ? '; Secure' : '');

function cookieToken(req) {
  return req.headers.cookie?.split(';').map((item) => item.trim())
    .find((item) => item.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
}

async function requestBody(req) {
  ensure(req.headers['content-type']?.split(';')[0] === 'application/json', 415, 'JSON content is required.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.from(chunk);
    size += bytes.length;
    ensure(size <= 16_384, 413, 'Request too large.');
    chunks.push(bytes);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {}
  throw new HttpError(400, 'Invalid JSON request.');
}

async function snapshot(db, user) {
  await expireTransfers(db);
  const facility = user.facilityId;
  const base = `SELECT t.id,t.phc_id,t.hospital_id,t.ambulance_id,t.patient_label,t.summary,t.priority,t.needs_ventilator,
    t.status,t.request_expires_at,t.hold_expires_at,t.picked_up_at,t.eta_at,t.prealert_ack_at,t.initial_vitals,
    t.created_at,t.updated_at,p.name AS phc_name, h.name AS hospital_name, a.name AS ambulance_name,
    b.code AS bed_code, v.code AS ventilator_code FROM transfers t
    JOIN facilities p ON p.id=t.phc_id JOIN facilities h ON h.id=t.hospital_id
    LEFT JOIN facilities a ON a.id=t.ambulance_id LEFT JOIN units b ON b.id=t.bed_id
    LEFT JOIN units v ON v.id=t.ventilator_id`;
  const filters = {
    phc: 't.phc_id=$1',
    hospital: 't.hospital_id=$1',
    ambulance: 't.ambulance_id=$1 AND (t.status IN (\'accepted\',\'en_route\',\'arrived\',\'handed_over\') OR t.picked_up_at IS NOT NULL)',
  };
  const unitSelect = `SELECT u.*, s.name AS actor FROM units u JOIN staff s ON s.id=u.updated_by`;
  if (user.role === 'wall') {
    const { rows: arrivals } = await db.query(`SELECT t.id, t.status, t.eta_at, t.priority, b.code AS bed_code
      FROM transfers t LEFT JOIN units b ON b.id=t.bed_id
      WHERE t.hospital_id=$1 AND t.status IN ('accepted','en_route','arrived')
      ORDER BY t.eta_at NULLS LAST, t.created_at`, [facility]);
    return { arrivals };
  }
  if (user.role === 'admin') {
    const { rows: facilities } = await db.query('SELECT * FROM facilities ORDER BY kind,name');
    const { rows: staff } = await db.query(`SELECT ${userFields},s.enabled FROM staff s LEFT JOIN facilities f ON f.id=s.facility_id ORDER BY s.role,s.name`);
    const { rows: events } = await db.query(`SELECT e.id, e.kind, e.occurred_at, e.recorded_at,
      CASE WHEN e.transfer_id IS NULL THEN e.detail ELSE '' END AS detail,
      s.name AS actor, f.name AS facility FROM events e LEFT JOIN staff s ON s.id=e.staff_id
      LEFT JOIN facilities f ON f.id=e.facility_id ORDER BY e.id DESC LIMIT 60`);
    return { facilities, staff, events };
  }

  return db.transaction(async (sql) => {
    const { rows: transfers } = await sql(base + ' WHERE ' + filters[user.role] + ' ORDER BY t.created_at DESC LIMIT 100', [facility]);
    const ids = transfers.map((row) => row.id);
    const eventResult = ids.length
      ? await sql(`SELECT e.id, e.transfer_id, e.kind, e.detail, e.vitals, e.occurred_at, e.recorded_at,
          s.name AS actor, f.name AS facility FROM events e LEFT JOIN staff s ON s.id=e.staff_id
          LEFT JOIN facilities f ON f.id=e.facility_id WHERE e.transfer_id = ANY($1::text[])
          ORDER BY e.occurred_at DESC, e.id DESC`, [ids])
      : { rows: [] };
    if (user.role === 'hospital') {
      const { rows: units } = await sql(unitSelect + ' WHERE u.facility_id=$1 ORDER BY u.kind,u.code', [facility]);
      const { rows: unitEvents } = await sql(`SELECT e.id, e.unit_id, e.kind, e.detail, e.occurred_at, e.recorded_at,
        s.name AS actor FROM events e LEFT JOIN staff s ON s.id=e.staff_id
        WHERE e.unit_id IN (SELECT id FROM units WHERE facility_id=$1)
        ORDER BY e.id DESC LIMIT 150`, [facility]);
      return { transfers, events: eventResult.rows, units, unitEvents };
    }
    if (user.role === 'phc') {
      const { rows: facilities } = await sql(`SELECT f.*,
        count(u.id) FILTER (WHERE u.kind='bed' AND u.status='available' AND u.confirmed_at >= now() - interval '30 minutes')::int AS available_beds,
        count(u.id) FILTER (WHERE u.kind='ventilator' AND u.status='available' AND u.confirmed_at >= now() - interval '30 minutes')::int AS available_vents,
        count(u.id) FILTER (WHERE u.status='available' AND u.confirmed_at < now() - interval '30 minutes')::int AS stale_units,
        max(u.confirmed_at) AS last_confirmed
        FROM facilities f LEFT JOIN units u ON f.id=u.facility_id
        WHERE f.kind IN ('hospital','ambulance') GROUP BY f.id ORDER BY f.name`);
      return { transfers, events: eventResult.rows, facilities };
    }
    return { transfers, events: eventResult.rows };
  });
}

export function createApi(dbPromise, { secure = false, demoLogin = true } = {}) {
  const attempts = new Map();
  return async (req, res, next) => {
    const path = (req.url || '').split('?')[0];
    if (!path.startsWith('/api/')) return next();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const db = await dbPromise;
      const method = req.method;
      if (method === 'POST') {
        ensure(req.headers['x-sanjeevani-client'] === 'pilot', 403, 'Invalid request origin.');
        if (req.headers.origin) {
          ensure(new URL(req.headers.origin).host === req.headers.host, 403, 'Invalid request origin.');
        }
      }
      let data;
      if (method === 'GET' && path === '/api/health') {
        await db.query('SELECT 1');
        data = { ok: true };
      } else if (method === 'GET' && path === '/api/config') {
        data = { demoLogin };
      } else if (method === 'POST' && path === '/api/login') {
        const ip = req.socket.remoteAddress || 'local';
        const now = Date.now();
        for (const [address, attempt] of attempts) if (attempt.until <= now) attempts.delete(address);
        const attempt = attempts.get(ip) || { count: 0, until: now + 60_000 };
        ensure(attempt.count < 15, 429, 'Too many sign-in attempts. Try again in one minute.');
        const body = await requestBody(req);
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
        const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
        const staff = (await db.query(`SELECT ${userFields},s.password_hash FROM staff s
          LEFT JOIN facilities f ON f.id=s.facility_id WHERE s.email=$1 AND s.enabled`, [email])).rows[0];
        const stored = staff?.password_hash || '00'.repeat(64);
        const [salt, encoded] = stored.includes(':') ? stored.split(':') : [email, stored];
        const expectedHash = Buffer.from(encoded, 'hex');
        const actualHash = Buffer.from(hashPassword(password, salt), 'hex');
        if (!timingSafeEqual(actualHash, expectedHash) || !staff) {
          attempt.count++;
          attempts.set(ip, attempt);
          throw new HttpError(401, 'Email or password is incorrect.');
        }
        const token = randomBytes(32).toString('hex');
        const oldToken = cookieToken(req);
        await db.transaction(async (sql) => {
          await sql('DELETE FROM sessions WHERE expires_at < now() OR token_hash=$1', [oldToken ? digest(oldToken) : null]);
          await sql("INSERT INTO sessions VALUES ($1,$2,now() + interval '12 hours')", [digest(token), staff.id]);
        });
        res.setHeader('Set-Cookie', sessionCookie(token, 43200, secure));
        const { password_hash, ...user } = staff;
        data = { user };
      } else {
        const token = cookieToken(req);
        const user = token && (await db.query(`SELECT ${userFields} FROM sessions x
          JOIN staff s ON s.id=x.staff_id LEFT JOIN facilities f ON f.id=s.facility_id
          WHERE x.token_hash=$1 AND x.expires_at > now() AND s.enabled`, [digest(token)])).rows[0];
        if (method === 'POST' && path === '/api/logout') {
          if (token) await db.query('DELETE FROM sessions WHERE token_hash=$1', [digest(token)]);
          res.setHeader('Set-Cookie', sessionCookie('', 0, secure));
          data = { ok: true };
        } else {
          ensure(user, 401, 'Sign in to continue.');
          const transferAction = path.match(/^\/api\/transfers\/(SG-[0-9A-F]{8})\/(actions|observations)$/);
          const unitAction = path.match(/^\/api\/units\/([a-zA-Z0-9-]+)$/);
          if (method === 'GET' && path === '/api/session') data = { user };
          else if (method === 'GET' && path === '/api/workspace') data = await snapshot(db, user);
          else if (method === 'POST' && path === '/api/operations') data = await manageNetwork(db, user, await requestBody(req));
          else if (method === 'POST' && path === '/api/transfers') data = await createTransfer(db, user, await requestBody(req));
          else if (method === 'POST' && transferAction) {
            const body = await requestBody(req);
            if (transferAction[2] === 'observations') data = await recordObservation(db, user, transferAction[1], body);
            else {
              await expireTransfers(db);
              data = await advanceTransfer(db, user, transferAction[1], body);
            }
          } else if (method === 'POST' && unitAction) data = await updateUnit(db, user, unitAction[1], await requestBody(req));
          else throw new HttpError(404, 'Endpoint unavailable.');
        }
      }
      res.end(JSON.stringify(data));
    } catch (error) {
      if (!(error instanceof HttpError)) console.error(error);
      res.statusCode = error instanceof HttpError ? error.status : 500;
      res.end(JSON.stringify({ error: error instanceof HttpError ? error.message : 'The server could not complete this request.' }));
    }
  };
}
