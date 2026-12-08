import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { createApi } from './api.mjs';
import { openDatabase } from './database.mjs';

let db;
let handle;
const password = 'SanjeevaniPilot26';
const clientHeader = { 'content-type': 'application/json', 'x-sanjeevani-client': 'pilot', host: 'localhost' };

before(async () => {
  db = await openDatabase({ directory: 'memory://', demoPassword: password });
  handle = createApi(Promise.resolve(db));
});

after(async () => { await db?.close(); });

async function request(path, body, cookie, extraHeaders = {}) {
  const req = Readable.from(body === undefined ? [] : [JSON.stringify(body)]);
  req.url = '/api/' + path;
  req.method = body === undefined ? 'GET' : 'POST';
  req.socket = { remoteAddress: 'test' };
  req.headers = { ...clientHeader, ...extraHeaders, ...(cookie ? { cookie } : {}) };
  const response = { statusCode: 200, headers: {}, setHeader(key, value) { this.headers[key] = value; },
    end(value) { this.data = JSON.parse(value); } };
  await handle(req, response, () => assert.fail('Missing API handler'));
  return response;
}

async function login(account, secret = password) {
  const reply = await request('login', { email: account + '@sanjeevani.test', password: secret });
  assert.equal(reply.statusCode, 200, JSON.stringify(reply.data));
  assert.match(reply.headers['Set-Cookie'], /HttpOnly; SameSite=Strict/);
  return reply.headers['Set-Cookie'].split(';')[0];
}

async function transfer(cookie, needsVentilator = false) {
  const response = await request('transfers', {
    patientLabel: 'Synthetic test case', summary: 'Synthetic assessment for workflow verification.',
    priority: 'time_sensitive', hospitalId: 'coronation', ambulanceId: 'als04', needsVentilator,
  }, cookie);
  assert.equal(response.statusCode, 200, JSON.stringify(response.data));
  return response.data.id;
}

const action = (cookie, id, name, body) => request('transfers/' + id + '/actions', { action: name, ...body }, cookie);
const view = async (cookie) => {
  const response = await request('workspace', undefined, cookie);
  assert.equal(response.statusCode, 200, JSON.stringify(response.data));
  return response.data;
};

test('three sessions share the referral through bed lock, pickup, delayed observations, alert, arrival and handover', async () => {
  const [phc, hospital, ambulance, wall, wrongHospital] = await Promise.all(['phc', 'hospital', 'ambulance', 'wall', 'doon'].map((account) => login(account)));
  const id = await transfer(phc, true);
  const conflicting = await transfer(phc);
  assert.equal((await view(ambulance)).transfers.some((item) => item.id === id), false);
  assert.equal((await view(wrongHospital)).transfers.some((item) => item.id === id), false);
  assert.equal((await action(wrongHospital, id, 'accept', { bedId: 'doon-ER-01' })).statusCode, 404);

  const bed = 'coronation-ER-01';
  const vent = 'coronation-VENT-01';
  const initial = (await view(hospital)).units.find((unit) => unit.id === bed);
  const confirmation = await request('units/' + bed, { confirm: true }, hospital);
  assert.equal(confirmation.statusCode, 200, JSON.stringify(confirmation.data));
  const reconfirmed = (await view(hospital)).units.find((unit) => unit.id === bed);
  assert.equal(+new Date(reconfirmed.changed_at), +new Date(initial.changed_at));
  assert.ok(+new Date(reconfirmed.confirmed_at) > +new Date(initial.confirmed_at));
  assert.equal((await request('units/' + bed, { status: 'occupied' }, phc)).statusCode, 403);

  const first = action(hospital, id, 'accept', { bedId: bed, ventilatorId: vent });
  const second = action(hospital, conflicting, 'accept', { bedId: bed });
  const accepted = await first;
  const refused = await second;
  assert.equal(accepted.statusCode, 200, JSON.stringify(accepted.data));
  assert.equal(refused.statusCode, 409);
  assert.equal((await request('units/' + bed, { status: 'available' }, hospital)).statusCode, 409);
  const hospitalView = await view(hospital);
  assert.equal(hospitalView.units.find((unit) => unit.id === bed).status, 'reserved');
  assert.equal(hospitalView.units.find((unit) => unit.id === vent).status, 'reserved');
  assert.equal((await view(phc)).transfers.find((item) => item.id === id).bed_code, 'ER-01');
  assert.equal((await view(ambulance)).transfers.find((item) => item.id === id).status, 'accepted');

  const wallView = (await view(wall)).arrivals.find((item) => item.id === id);
  assert.equal(wallView.bed_code, 'ER-01');
  assert.equal('patient_label' in wallView, false);
  assert.equal('summary' in wallView, false);
  assert.equal((await action(wall, id, 'handover')).statusCode, 404);

  assert.equal((await action(ambulance, id, 'pickup')).statusCode, 200);
  assert.equal((await action(ambulance, id, 'eta', { minutes: 12 })).statusCode, 200);
  assert.equal((await action(hospital, id, 'acknowledge')).statusCode, 200);
  assert.equal((await action(hospital, id, 'acknowledge')).statusCode, 409);
  const observation = { clientId: randomUUID(), occurredAt: new Date().toISOString(), detail: 'Synthetic observation saved while disconnected.', vitals: { pulse: 101, spo2: 96 } };
  assert.equal((await action(ambulance, id, 'arrive')).statusCode, 200);
  assert.equal((await action(hospital, id, 'handover', { note: 'Pilot handover received.' })).statusCode, 200);
  for (let attempt = 0; attempt < 2; attempt++) {
    assert.equal((await request('transfers/' + id + '/observations', observation, ambulance)).statusCode, 200);
  }
  const finished = await view(hospital);
  assert.equal(finished.transfers.find((item) => item.id === id).status, 'handed_over');
  assert.equal(finished.units.find((unit) => unit.id === bed).status, 'occupied');
  assert.equal(finished.events.filter((event) => event.transfer_id === id && event.kind === 'observation').length, 1);
  const recorded = finished.events.find((event) => event.transfer_id === id && event.kind === 'observation');
  assert.equal(recorded.occurred_at, observation.occurredAt);
  assert.deepEqual(recorded.vitals, observation.vitals);
});

test('expired holds release capacity and referrals can be redirected to a different ER', async () => {
  const [phc, hospital, alternative] = await Promise.all(['phc', 'hospital', 'doon'].map((account) => login(account)));
  const id = await transfer(phc);
  const bedId = 'coronation-ER-05';
  assert.equal((await action(hospital, id, 'accept', { bedId })).statusCode, 200);
  await db.query("UPDATE transfers SET hold_expires_at=now() - interval '1 minute' WHERE id=$1", [id]);
  const snapshot = await view(hospital);
  assert.equal(snapshot.transfers.find((item) => item.id === id).status, 'expired');
  assert.equal(snapshot.units.find((unit) => unit.id === bedId).status, 'available');
  assert.equal((await action(phc, id, 'reroute', { hospitalId: 'doon' })).statusCode, 200);
  assert.equal((await view(hospital)).transfers.some((item) => item.id === id), false);
  assert.equal((await view(alternative)).transfers.find((item) => item.id === id).status, 'requested');
  assert.equal((await action(alternative, id, 'accept', { bedId: 'doon-ER-01' })).statusCode, 200);
});

test('operations can provision resources and revoke access without exposing clinical summaries', async () => {
  const admin = await login('admin');
  const phc = await login('phc');
  const resource = { action: 'resource', facilityId: 'coronation', kind: 'bed', code: 'PILOT-TEST', ward: 'Training' };
  assert.equal((await request('operations', resource, phc)).statusCode, 403);
  assert.equal((await request('operations', resource, admin)).statusCode, 200);
  assert.equal((await request('operations', resource, admin)).statusCode, 409);
  assert.equal((await request('operations', { action: 'staff', name: 'Test Operator', email: 'test@sanjeevani.test',
    password, role: 'hospital', facilityId: 'coronation' }, admin)).statusCode, 200);
  const user = (await view(admin)).staff.find((item) => item.name === 'Test Operator');
  const account = await login('test');
  assert.equal((await request('operations', { action: 'access', staffId: user.id, enabled: false }, admin)).statusCode, 200);
  assert.equal((await request('session', undefined, account)).statusCode, 401);
  assert.ok((await view(admin)).events.some((item) => item.kind === 'staff_disabled'));
  assert.equal((await request('login', { email: 'phc@sanjeevani.test', password }, undefined, { origin: 'https://example.com' })).statusCode, 403);
});


test('a retried referral submission returns the existing case and preserves structured vitals', async () => {
  const phc = await login('phc');
  const body = { requestId: randomUUID(), patientLabel: 'Synthetic retry case', summary: 'Pilot referral.',
    priority: 'routine', hospitalId: 'coronation', ambulanceId: 'als04', needsVentilator: false, vitals: { systolic: 110 } };
  const first = await request('transfers', body, phc);
  const retry = await request('transfers', body, phc);
  assert.equal(first.statusCode, 200, JSON.stringify(first.data));
  assert.equal(retry.statusCode, 200, JSON.stringify(retry.data));
  assert.equal(first.data.id, retry.data.id);
  const matching = (await view(phc)).transfers.filter((item) => item.patient_label === body.patientLabel);
  assert.equal(matching.length, 1);
  assert.deepEqual(matching[0].initial_vitals, body.vitals);
});
