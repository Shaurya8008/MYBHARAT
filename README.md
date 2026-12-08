# Sanjeevani Grid

Sanjeevani Grid is a sample-data pilot for coordinating one emergency referral among a rural primary health centre, an ambulance crew, and a hospital emergency department.

## Run locally

Requires Node.js 22 and npm.

```sh
npm ci
npm run build
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The sign-in page provides six separate sample accounts. Use separate browser profiles for simultaneous staff sessions. A single browser profile shares a sign-in across its tabs.

The local server stores data in embedded PostgreSQL under `.pilot-data/`. Set `DATABASE_URL` to use a networked PostgreSQL instance. Use `SANJEEVANI_DATA_DIR` to select another local database directory, or `HOST` and `PORT` to change the server address. Set `PILOT_PASSWORD` on first database initialization to choose a password for the seeded accounts and hide the sample login shortcuts. It does not rotate credentials on a previously initialized database. Keep the default sample instance on loopback. For a private test instance behind HTTPS, enable `PILOT_SECURE_COOKIES=true`.

`npm run dev` runs the Vite frontend and the same API locally. Use the built app over HTTPS or loopback to verify reloads during outages, because the service worker is installed in production builds only. Run `npm test` for the API and database regression checks.

## Walk through a transfer

1. **PHC referral desk.** Create a referral with a sample case label, priority, vitals, receiving hospital, and ambulance. Leave automatic clinical grading out of the workflow. A clinician selects the priority.
2. **Hospital command.** Open the request, select the bed and, where requested, the ventilator, then accept. The database places the hold in a transaction. Requested referrals expire after 10 minutes. A hold expires after 30 minutes if pickup has not occurred. The PHC can redirect an expired or declined referral to a receiving hospital.
3. **Ambulance crew.** Confirm pickup and send an ETA. Log a structured set of vitals or an intervention. If disconnected during transit, the device saves the observation and retries delivery after reconnecting. The outbox distinguishes pending delivery from errors. Mark arrival from the crew workspace.
4. **Hospital command.** Review the pre-arrival notification when the reported ETA falls within 15 minutes. Acknowledge it, then confirm handover after the crew records arrival. The reserved capacity becomes occupied.
5. **Arrival board and operations.** The separate read-only wall account displays case references, bay assignments, and ETAs. Operations staff can add facilities, resources, and staff, disable access, and see non-clinical audit events.

### Capacity and time

The bed board shows when the status changed and when staff last confirmed it. Confirming a status again updates only the confirmation time. Availability older than 30 minutes is excluded from the PHC's recently confirmed count. The hospital can still explicitly confirm capacity during reservation. Dates and times are displayed in IST. Observation timestamps distinguish the time entered by the crew from the time received by the server.

### Pilot scope

This repository uses sample accounts and facilities. It has no live ABHA, SMS, GPS, dispatch service, or hospital inventory integration. Use synthetic cases only. Clinical deployment would require organizational authentication, device controls, patient-data governance, and partner validation. The older standalone mockup remains in `prototype/`.

The active React interface lives in `src/pilot/`. The API, workflow rules, database schema, and regression checks live in `server/`.

## Render and Neon demo hosting

`render.yaml` configures a free Docker web service in Singapore with `/api/health` as its readiness check. The Docker image requires a PostgreSQL connection and sets secure session cookies for HTTPS. Supply a fresh Neon project's PostgreSQL connection string as `DATABASE_URL` in Render's secret prompt. Hosted initialization creates the schema and sample accounts in the new database. Keep the connection string out of version control.

The hosted instance is for synthetic demo cases. Its sample login buttons are public.
