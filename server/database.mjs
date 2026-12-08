import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { scryptSync } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

export function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex');
}

export async function openDatabase({ url, directory, demoPassword }) {
  const pool = url ? new pg.Pool({ connectionString: url }) : null;
  const embedded = pool ? null : new PGlite(directory);
  const query = (sql, args) => (pool || embedded).query(sql, args);
  const transaction = embedded
    ? (callback) => embedded.transaction((tx) => callback((sql, args) => tx.query(sql, args)))
    : async (callback) => {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await callback((sql, args) => client.query(sql, args));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    };

  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  if (embedded) await embedded.exec(schema);
  else await pool.query(schema);
  await transaction(async (sql) => {
    const firstRun = await sql('INSERT INTO pilot_seed VALUES (1) ON CONFLICT DO NOTHING RETURNING version');
    if (!firstRun.rows.length) return;
    await sql(`INSERT INTO facilities VALUES
      ('chakrata', 'Chakrata Primary Health Centre', 'phc', 'Dehradun district'),
      ('coronation', 'Coronation District Hospital', 'hospital', 'Dehradun'),
      ('doon', 'Doon Medical College Hospital', 'hospital', 'Dehradun'),
      ('als04', 'ALS Unit 04', 'ambulance', 'Dehradun district')`);
    const accounts = [
      ['phc', 'Dr. Ananya Rao', 'phc', 'chakrata'],
      ['hospital', 'Meera Sharma', 'hospital', 'coronation'],
      ['doon', 'Nisha Gupta', 'hospital', 'doon'],
      ['ambulance', 'Arjun Negi', 'ambulance', 'als04'],
      ['wall', 'ER Wall Display', 'wall', 'coronation'],
      ['admin', 'Network Operator', 'admin', null],
    ];
    for (const [id, name, role, facility] of accounts) {
      const email = id + '@sanjeevani.test';
      await sql('INSERT INTO staff (id,name,email,password_hash,role,facility_id) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, name, email, hashPassword(demoPassword, email), role, facility]);
    }
    const seedUnits = [
      ['ER-01', 'Resuscitation', 'available', 8], ['ER-02', 'Resuscitation', 'occupied', 36],
      ['ER-03', 'Emergency', 'available', 23], ['ER-04', 'Emergency', 'cleaning', 6],
      ['ER-05', 'Emergency', 'available', 4], ['ER-06', 'Emergency', 'out_of_service', 63],
      ['ICU-01', 'Critical care', 'occupied', 80], ['ICU-02', 'Critical care', 'available', 15],
      ['VENT-01', 'Critical care', 'available', 7], ['VENT-02', 'Critical care', 'occupied', 24],
    ];
    for (const [code, ward, status, age] of seedUnits) {
      await sql(`INSERT INTO units (id, facility_id, code, ward, kind, status, changed_at, confirmed_at, updated_by)
        VALUES ($1,'coronation',$2,$3,$4,$5,now() - $6 * interval '1 minute',now() - $6 * interval '1 minute','hospital')`,
        ['coronation-' + code, code, ward, code.startsWith('VENT') ? 'ventilator' : 'bed', status, age]);
      await sql(`INSERT INTO events (unit_id, facility_id, staff_id, kind, detail, occurred_at)
        VALUES ($1,'coronation','hospital','unit_updated',$2,now() - $3 * interval '1 minute')`,
        ['coronation-' + code, status, age]);
    }
    await sql(`INSERT INTO units (id, facility_id, code, ward, kind, status, updated_by) VALUES
      ('doon-ER-01','doon','ER-01','Emergency','bed','available','doon'),
      ('doon-ER-02','doon','ER-02','Emergency','bed','occupied','doon'),
      ('doon-VENT-01','doon','VENT-01','Emergency','ventilator','available','doon')`);
  });
  return { query, transaction, close: () => pool ? pool.end() : embedded.close() };
}

export function databaseOptions(root) {
  return {
    url: process.env.DATABASE_URL,
    directory: process.env.SANJEEVANI_DATA_DIR || join(root, '.pilot-data'),
    demoPassword: process.env.PILOT_PASSWORD || 'SanjeevaniPilot26',
  };
}
