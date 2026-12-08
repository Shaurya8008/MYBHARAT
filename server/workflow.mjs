import { randomUUID } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function ensure(condition, status, message) {
  if (!condition) throw new HttpError(status, message);
}

function text(value, name, max, required = true) {
  ensure(typeof value === 'string' || (!required && value === undefined), 400, name + ' must be text.');
  const result = (value || '').trim();
  ensure(result.length <= max && (!required || result.length > 0), 400,
    name + (required ? ' is required and must be at most ' : ' must be at most ') + max + ' characters.');
  return result;
}

const uuidPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function vitalValues(input = {}) {
  ensure(input && typeof input === 'object' && !Array.isArray(input), 400, 'Invalid vitals.');
  const result = {};
  for (const [key, max] of Object.entries({ systolic: 400, diastolic: 300, pulse: 400, spo2: 100 })) {
    const value = input[key];
    if (value === undefined || value === null) continue;
    ensure(Number.isInteger(value) && value >= 0 && value <= max, 400, 'Enter a valid value for ' + key + '.');
    result[key] = value;
  }
  return result;
}

async function event(sql, { transfer, unit, facility, actor, kind, detail = '', clientId, occurredAt, vitals = {} }) {
  await sql(`INSERT INTO events (transfer_id, unit_id, facility_id, staff_id, kind, detail, client_id, occurred_at, vitals)
    VALUES ($1,$2,$3,$4,$5,$6,$7,coalesce($8::timestamptz,now()),$9)`,
    [transfer || null, unit || null, facility || null, actor || null, kind, detail, clientId || null, occurredAt || null, JSON.stringify(vitals)]);
}

async function changeUnit(sql, unit, status, actor, transfer) {
  const updated = (await sql(`UPDATE units SET status=$2,
    changed_at=CASE WHEN status=$2 THEN changed_at ELSE now() END, confirmed_at=now(), updated_by=$3
    WHERE id=$1 RETURNING facility_id`, [unit, status, actor])).rows[0];
  await event(sql, { transfer, unit, facility: updated.facility_id, actor,
    kind: 'unit_updated', detail: status });
}

async function releaseUnits(sql, transfer, actor) {
  const owner = actor || (await sql('SELECT updated_by FROM units WHERE id=$1', [transfer.bed_id])).rows[0]?.updated_by;
  for (const id of [transfer.bed_id, transfer.ventilator_id].filter(Boolean)) {
    await changeUnit(sql, id, 'available', owner, transfer.id);
  }
}

export async function expireTransfers(db) {
  await db.transaction(async (sql) => {
    const { rows } = await sql(`SELECT * FROM transfers WHERE
      (status='requested' AND request_expires_at <= now()) OR
      (status='accepted' AND hold_expires_at <= now()) FOR UPDATE`);
    for (const transfer of rows) {
      await releaseUnits(sql, transfer);
      await sql(`UPDATE transfers SET status='expired', bed_id=NULL, ventilator_id=NULL,
        hold_expires_at=NULL, updated_at=now() WHERE id=$1`, [transfer.id]);
      await event(sql, { transfer: transfer.id, facility: transfer.hospital_id,
        kind: 'expired', detail: transfer.status === 'accepted' ? 'Reservation expired before pickup.' : 'The referral was not accepted before the response window ended.' });
    }
  });
}

async function validateFacility(sql, id, kind) {
  const result = await sql('SELECT id FROM facilities WHERE id=$1 AND kind=$2', [id, kind]);
  ensure(result.rows.length, 400, 'Choose a valid ' + kind + ' facility.');
}

export async function createTransfer(db, user, body) {
  ensure(user.role === 'phc', 403, 'Only the referring PHC can create a referral.');
  const patient = text(body.patientLabel, 'Case label', 65);
  const summary = text(body.summary, 'Referral summary', 1000);
  const hospital = text(body.hospitalId, 'Receiving hospital', 60);
  const ambulance = text(body.ambulanceId, 'Ambulance assignment', 60);
  ensure(['urgent', 'time_sensitive', 'routine'].includes(body.priority), 400, 'Select a priority.');
  ensure(typeof body.needsVentilator === 'boolean', 400, 'Specify whether a ventilator is needed.');
  const vitals = vitalValues(body.vitals);
  const requestId = body.requestId || null;
  ensure(!requestId || (typeof requestId === 'string' && uuidPattern.test(requestId)), 400, 'Invalid referral request identifier.');
  const id = 'SG-' + randomUUID().slice(0, 8).toUpperCase();
  return db.transaction(async (sql) => {
    await validateFacility(sql, hospital, 'hospital');
    await validateFacility(sql, ambulance, 'ambulance');
    const inserted = await sql(`INSERT INTO transfers (id, phc_id, hospital_id, ambulance_id, patient_label, summary,
      priority, needs_ventilator, status, request_expires_at, initial_vitals, origin_request_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'requested',now() + interval '10 minutes',$9,$10)
      ON CONFLICT (origin_request_id) DO NOTHING RETURNING id`,
      [id, user.facilityId, hospital, ambulance, patient, summary, body.priority, body.needsVentilator, JSON.stringify(vitals), requestId]);
    if (!inserted.rows.length) {
      const existing = (await sql('SELECT id FROM transfers WHERE phc_id=$1 AND origin_request_id=$2', [user.facilityId, requestId])).rows[0];
      ensure(existing, 409, 'Referral request identifier already in use.');
      return { id: existing.id };
    }
    await event(sql, { transfer: id, facility: user.facilityId, actor: user.id, kind: 'requested', detail: 'Referral submitted.' });
    return { id };
  });
}

function roleAllows(user, transfer, role) {
  return user.role === role && user.facilityId === transfer[role + '_id'];
}

async function reserve(sql, transfer, unitId, kind, actor) {
  const { rows } = await sql('SELECT * FROM units WHERE id=$1 AND facility_id=$2 AND kind=$3 FOR UPDATE',
    [unitId, transfer.hospital_id, kind]);
  ensure(rows[0]?.status === 'available', 409, 'That ' + kind + ' is no longer available. Choose another.');
  await changeUnit(sql, unitId, 'reserved', actor, transfer.id);
}

export async function advanceTransfer(db, user, id, body) {
  return db.transaction(async (sql) => {
    const row = (await sql(`SELECT *, request_expires_at > now() AS request_open,
      hold_expires_at > now() AS hold_open FROM transfers WHERE id=$1 FOR UPDATE`, [id])).rows[0];
    ensure(row && ['phc', 'hospital', 'ambulance'].some((role) => roleAllows(user, row, role)), 404, 'Referral unavailable.');
    const action = body.action;
    const phc = roleAllows(user, row, 'phc');
    const hospital = roleAllows(user, row, 'hospital');
    const ambulance = roleAllows(user, row, 'ambulance');
    let detail = '';
    let kind = action;
    switch (action) {
      case 'accept': {
        ensure(hospital && row.status === 'requested' && row.request_open, 409, 'This request can no longer be accepted.');
        const bed = text(body.bedId, 'Bed', 90);
        const ventilator = row.needs_ventilator ? text(body.ventilatorId, 'Ventilator', 90) : null;
        await reserve(sql, row, bed, 'bed', user.id);
        if (ventilator) await reserve(sql, row, ventilator, 'ventilator', user.id);
        await sql(`UPDATE transfers SET status=$2, bed_id=$3, ventilator_id=$4,
          hold_expires_at=CASE WHEN picked_up_at IS NULL THEN now() + interval '30 minutes' END,
          updated_at=now() WHERE id=$1`, [id, row.picked_up_at ? 'en_route' : 'accepted', bed, ventilator]);
        kind = 'accepted';
        detail = 'Receiving hospital accepted and reserved capacity.';
        break;
      }
      case 'decline':
        ensure(hospital && row.status === 'requested' && row.request_open, 409, 'This request can no longer be declined.');
        detail = text(body.reason, 'Reason', 240);
        await sql("UPDATE transfers SET status='declined', updated_at=now() WHERE id=$1", [id]);
        kind = 'declined';
        break;
      case 'reroute': {
        ensure(phc && !['arrived', 'handed_over', 'cancelled'].includes(row.status), 409, 'This referral can no longer be redirected.');
        const destination = text(body.hospitalId, 'Receiving hospital', 60);
        await validateFacility(sql, destination, 'hospital');
        ensure(destination !== row.hospital_id || ['expired', 'declined'].includes(row.status), 409, 'Choose another receiving hospital.');
        await releaseUnits(sql, row, user.id);
        await sql(`UPDATE transfers SET hospital_id=$2, status='requested', bed_id=NULL, ventilator_id=NULL,
          request_expires_at=now() + interval '10 minutes', hold_expires_at=NULL, eta_at=NULL, prealert_ack_at=NULL, updated_at=now() WHERE id=$1`, [id, destination]);
        kind = 'rerouted';
        detail = 'Destination changed. Waiting for the receiving hospital to confirm.';
        break;
      }
      case 'cancel':
        ensure(phc && !row.picked_up_at && !['handed_over', 'cancelled'].includes(row.status), 409, 'This referral can no longer be cancelled.');
        detail = text(body.reason, 'Reason', 240);
        await releaseUnits(sql, row, user.id);
        await sql(`UPDATE transfers SET status='cancelled', bed_id=NULL, ventilator_id=NULL,
          hold_expires_at=NULL, updated_at=now() WHERE id=$1`, [id]);
        kind = 'cancelled';
        break;
      case 'pickup':
        ensure(ambulance && row.status === 'accepted' && row.hold_open, 409, 'A current hospital reservation is required before pickup.');
        await sql(`UPDATE transfers SET status='en_route', picked_up_at=now(), hold_expires_at=NULL, updated_at=now() WHERE id=$1`, [id]);
        kind = 'picked_up';
        detail = 'Crew confirmed pickup and departure.';
        break;
      case 'eta': {
        ensure(ambulance && row.status === 'en_route', 409, 'ETA can be updated once the crew is en route.');
        ensure(Number.isInteger(body.minutes) && body.minutes >= 0 && body.minutes <= 240, 400, 'Enter an ETA between 0 and 240 minutes.');
        await sql("UPDATE transfers SET eta_at=now() + $2 * interval '1 minute', updated_at=now() WHERE id=$1", [id, body.minutes]);
        kind = 'eta_updated';
        detail = 'Crew reported ' + body.minutes + ' min to arrival.';
        break;
      }
      case 'acknowledge': {
        const due = row.eta_at && new Date(row.eta_at).getTime() - Date.now() <= 15 * 60_000;
        ensure(hospital && row.status === 'en_route' && due && !row.prealert_ack_at, 409, 'There is no pending pre-arrival alert.');
        await sql('UPDATE transfers SET prealert_ack_at=now(), updated_at=now() WHERE id=$1', [id]);
        kind = 'prealert_acknowledged';
        detail = 'Receiving ER acknowledged the pre-arrival alert.';
        break;
      }
      case 'arrive':
        ensure(ambulance && row.status === 'en_route', 409, 'Confirm the destination and depart before marking arrival.');
        await sql("UPDATE transfers SET status='arrived', updated_at=now() WHERE id=$1", [id]);
        kind = 'arrived';
        detail = 'Crew confirmed arrival.';
        break;
      case 'handover':
        ensure(hospital && row.status === 'arrived', 409, 'The crew must confirm arrival before ER handover.');
        detail = text(body.note, 'Handover note', 600, false) || 'Receiving staff confirmed handover.';
        for (const unit of [row.bed_id, row.ventilator_id].filter(Boolean)) {
          await changeUnit(sql, unit, 'occupied', user.id, id);
        }
        await sql("UPDATE transfers SET status='handed_over', updated_at=now() WHERE id=$1", [id]);
        kind = 'handed_over';
        break;
      default:
        throw new HttpError(400, 'Unknown workflow action.');
    }
    await event(sql, { transfer: id, facility: user.facilityId, actor: user.id, kind, detail });
    return { id };
  });
}

export async function updateUnit(db, user, id, body) {
  ensure(user.role === 'hospital', 403, 'Only hospital staff can update resources.');
  const allowed = ['available', 'occupied', 'cleaning', 'out_of_service'];
  await db.transaction(async (sql) => {
    const unit = (await sql('SELECT * FROM units WHERE id=$1 AND facility_id=$2 FOR UPDATE', [id, user.facilityId])).rows[0];
    ensure(unit, 404, 'Resource unavailable.');
    const status = body.confirm === true ? unit.status : body.status;
    ensure(body.confirm === true || (unit.status !== 'reserved' && allowed.includes(status)), 409,
      'Reserved resources can be released only through the referral.');
    await changeUnit(sql, id, status, user.id);
  });
  return { id };
}

export async function recordObservation(db, user, id, body) {
  ensure(user.role === 'ambulance', 403, 'Only the assigned crew can record ambulance observations.');
  const vitals = vitalValues(body.vitals);
  const detail = text(body.detail, 'Observation', 800, false);
  ensure(detail.length || Object.keys(vitals).length, 400, 'Enter vitals or a note to save.');
  ensure(typeof body.clientId === 'string' && uuidPattern.test(body.clientId), 400, 'Invalid observation identifier.');
  ensure(typeof body.occurredAt === 'string', 400, 'A valid observation timestamp is required.');
  const occurredAt = new Date(body.occurredAt);
  ensure(Number.isFinite(+occurredAt) && +occurredAt <= Date.now() + 5 * 60_000, 400, 'A valid observation timestamp is required.');
  return db.transaction(async (sql) => {
    const row = (await sql('SELECT * FROM transfers WHERE id=$1 AND ambulance_id=$2 FOR UPDATE', [id, user.facilityId])).rows[0];
    ensure(row, 404, 'Assigned referral unavailable.');
    const existing = (await sql('SELECT transfer_id, staff_id, detail, vitals FROM events WHERE client_id=$1', [body.clientId])).rows[0];
    if (existing) {
      ensure(existing.transfer_id === id && existing.staff_id === user.id && existing.detail === detail && Object.entries(existing.vitals).every(([key, value]) => vitals[key] === value) &&
        Object.keys(existing.vitals).length === Object.keys(vitals).length, 409, 'Observation identifier already in use.');
      return { id: body.clientId };
    }
    ensure(row.picked_up_at && +occurredAt >= +new Date(row.picked_up_at) - 5 * 60_000 &&
      (!['arrived', 'handed_over'].includes(row.status) || +occurredAt <= +new Date(row.updated_at) + 5 * 60_000),
    409, 'The observation time falls outside the transfer.');
    await event(sql, { transfer: id, facility: user.facilityId, actor: user.id, kind: 'observation',
      detail, vitals, clientId: body.clientId, occurredAt });
    return { id: body.clientId };
  });
}
