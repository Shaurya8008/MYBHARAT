import { randomBytes, randomUUID } from 'node:crypto';
import { ensure } from './workflow.mjs';
import { hashPassword } from './database.mjs';

function required(value, label, max) {
  ensure(typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max, 400,
    'Enter a valid ' + label + '.');
  return value.trim();
}

async function audit(sql, user, kind, detail, facility, unit = null) {
  await sql('INSERT INTO events (facility_id, unit_id, staff_id, kind, detail) VALUES ($1,$2,$3,$4,$5)',
    [facility, unit, user.id, kind, detail]);
}

export async function manageNetwork(db, user, body) {
  ensure(user.role === 'admin', 403, 'Network operations access is required.');
  return db.transaction(async (sql) => {
    const id = randomUUID();
    if (body.action === 'facility') {
      const name = required(body.name, 'facility name', 100);
      const location = required(body.location, 'location', 85);
      ensure(['hospital', 'phc', 'ambulance'].includes(body.kind), 400, 'Select a facility type.');
      await sql('INSERT INTO facilities (id,name,kind,location) VALUES ($1,$2,$3,$4)', [id, name, body.kind, location]);
      await audit(sql, user, 'facility_added', name, id);
    } else if (body.action === 'resource') {
      const code = required(body.code, 'resource identifier', 30);
      const ward = required(body.ward, 'ward name', 70);
      const facility = required(body.facilityId, 'hospital', 65);
      ensure(['bed', 'ventilator'].includes(body.kind), 400, 'Select a resource type.');
      const { rows } = await sql("SELECT id FROM facilities WHERE id=$1 AND kind='hospital'", [facility]);
      ensure(rows.length, 400, 'Select a valid hospital.');
      const created = await sql(`INSERT INTO units (id,facility_id,code,ward,kind,status,updated_by)
        VALUES ($1,$2,$3,$4,$5,'out_of_service',$6) ON CONFLICT (facility_id,code) DO NOTHING RETURNING id`,
        [id, facility, code, ward, body.kind, user.id]);
      ensure(created.rows.length, 409, 'That resource identifier is already registered at the hospital.');
      await audit(sql, user, 'resource_configured', code + ' · ' + ward, facility, id);
    } else if (body.action === 'staff') {
      const name = required(body.name, 'staff name', 70);
      const email = required(body.email, 'email address', 160).toLowerCase();
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 400, 'Enter a valid email address.');
      const password = required(body.password, 'temporary password', 160);
      ensure(password.length >= 12, 400, 'Use a temporary password with at least 12 characters.');
      const facility = required(body.facilityId, 'facility', 65);
      const role = body.role;
      ensure(['phc', 'hospital', 'ambulance', 'wall'].includes(role), 400, 'Select a workspace role.');
      const { rows } = await sql('SELECT id FROM facilities WHERE id=$1 AND kind=$2',
        [facility, role === 'wall' ? 'hospital' : role]);
      ensure(rows.length, 400, 'The facility must match the workspace role.');
      const salt = randomBytes(16).toString('hex');
      const added = await sql(`INSERT INTO staff (id,name,email,password_hash,role,facility_id)
        VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (email) DO NOTHING RETURNING id`,
        [id, name, email, salt + ':' + hashPassword(password, salt), role, facility]);
      ensure(added.rows.length, 409, 'An account already uses that email.');
      await audit(sql, user, 'staff_added', name, facility);
    } else if (body.action === 'access') {
      const target = required(body.staffId, 'staff account', 65);
      ensure(typeof body.enabled === 'boolean', 400, 'Choose an access state.');
      const changed = await sql("UPDATE staff SET enabled=$2 WHERE id=$1 AND role<>'admin' RETURNING name,facility_id", [target, body.enabled]);
      ensure(changed.rows.length, 404, 'Staff account unavailable.');
      if (!body.enabled) await sql('DELETE FROM sessions WHERE staff_id=$1', [target]);
      await audit(sql, user, body.enabled ? 'staff_enabled' : 'staff_disabled', changed.rows[0].name, changed.rows[0].facility_id);
    } else {
      ensure(false, 400, 'Unknown operations action.');
    }
    return { ok: true };
  });
}
