import { Hospital } from '../types';

export const NEARBY_HOSPITALS: Hospital[] = [
  {
    id: 'h1',
    name: 'District Hospital Dehradun (Coronation ER)',
    distanceKm: 38,
    etaMins: 42,
    status: 'OPTIMAL_MATCH',
    beds: 3,
    ventilators: 2,
    asvVials: 30,
    bloodUnits: 8,
    badge: 'Recommended (100% Resource Match)',
  },
  {
    id: 'h2',
    name: 'Sub-District Hospital Vikasnagar',
    distanceKm: 24,
    etaMins: 26,
    status: 'NO_VENTILATOR',
    beds: 2,
    ventilators: 0,
    asvVials: 10,
    bloodUnits: 2,
    badge: 'Auto-Filtered: 0 ICU Ventilators Free',
  },
  {
    id: 'h3',
    name: 'Govt. Doon Medical College Hospital',
    distanceKm: 46,
    etaMins: 52,
    status: 'BACKUP_READY',
    beds: 5,
    ventilators: 4,
    asvVials: 45,
    bloodUnits: 14,
    badge: 'Secondary Auto-Failover Route',
  },
];

