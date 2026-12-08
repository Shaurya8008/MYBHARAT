CREATE TABLE IF NOT EXISTS facilities (
  id text PRIMARY KEY,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('phc', 'hospital', 'ambulance')),
  location text NOT NULL
);
CREATE TABLE IF NOT EXISTS staff (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('phc', 'hospital', 'ambulance', 'wall', 'admin')),
  facility_id text REFERENCES facilities(id)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  staff_id text NOT NULL REFERENCES staff(id),
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS units (
  id text PRIMARY KEY,
  facility_id text NOT NULL REFERENCES facilities(id),
  code text NOT NULL,
  ward text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('bed', 'ventilator')),
  status text NOT NULL CHECK (status IN ('available', 'reserved', 'occupied', 'cleaning', 'out_of_service')),
  changed_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL REFERENCES staff(id),
  UNIQUE (facility_id, code)
);
CREATE TABLE IF NOT EXISTS transfers (
  id text PRIMARY KEY,
  phc_id text NOT NULL REFERENCES facilities(id),
  hospital_id text NOT NULL REFERENCES facilities(id),
  ambulance_id text REFERENCES facilities(id),
  patient_label text NOT NULL,
  summary text NOT NULL,
  priority text NOT NULL CHECK (priority IN ('urgent', 'time_sensitive', 'routine')),
  needs_ventilator boolean NOT NULL,
  status text NOT NULL CHECK (status IN ('requested', 'accepted', 'en_route', 'arrived', 'handed_over', 'declined', 'expired', 'cancelled')),
  bed_id text REFERENCES units(id),
  ventilator_id text REFERENCES units(id),
  request_expires_at timestamptz,
  hold_expires_at timestamptz,
  picked_up_at timestamptz,
  eta_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS active_bed_assignment ON transfers(bed_id)
  WHERE status IN ('accepted', 'en_route', 'arrived');
CREATE UNIQUE INDEX IF NOT EXISTS active_ventilator_assignment ON transfers(ventilator_id)
  WHERE status IN ('accepted', 'en_route', 'arrived');
CREATE TABLE IF NOT EXISTS events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  transfer_id text REFERENCES transfers(id),
  unit_id text REFERENCES units(id),
  facility_id text REFERENCES facilities(id),
  staff_id text REFERENCES staff(id),
  kind text NOT NULL,
  detail text NOT NULL DEFAULT '',
  client_id uuid UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS transfer_event_lookup ON events(transfer_id, recorded_at);
CREATE INDEX IF NOT EXISTS unit_event_lookup ON events(unit_id, recorded_at);
CREATE TABLE IF NOT EXISTS pilot_seed (version integer PRIMARY KEY);
ALTER TABLE staff ADD COLUMN IF NOT EXISTS enabled boolean NOT NULL DEFAULT true;
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS prealert_ack_at timestamptz;
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS initial_vitals jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE transfers ADD COLUMN IF NOT EXISTS origin_request_id uuid UNIQUE;
ALTER TABLE events ADD COLUMN IF NOT EXISTS vitals jsonb NOT NULL DEFAULT '{}'::jsonb;
