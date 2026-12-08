import type { PendingObservation, User, Workspace } from './model';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, payload?: object): Promise<T> {
  const response = await fetch('/api/' + path, {
    method: payload ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(payload ? 9000 : 4200),
    headers: payload ? { 'Content-Type': 'application/json', 'X-Sanjeevani-Client': 'pilot' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new ApiError(response.status, result.error || 'The request could not be completed.');
  return result as T;
}

type CrewCache = { user: User; data: Workspace; expiresAt: number };
type StoredObservation = PendingObservation & { ownerId: string };
let connection: Promise<IDBDatabase> | undefined;

function openStorage() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open('sanjeevani-crew', 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('session');
        const outbox = request.result.createObjectStore('outbox', { keyPath: 'clientId' });
        outbox.createIndex('ownerId', 'ownerId');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    connection.catch(() => { connection = undefined; });
  }
  return connection;
}

async function request<T>(store: 'session' | 'outbox', mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const database = await openStorage();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, mode);
    const result = operation(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(result.result);
    transaction.onabort = () => reject(transaction.error || new Error('Device storage is unavailable.'));
    transaction.onerror = () => reject(transaction.error || new Error('Device storage is unavailable.'));
  });
}

export const readCrewCache = () => request<CrewCache | undefined>('session', 'readonly', (store) => store.get('active'));
export const writeCrewCache = (user: User, data: Workspace, expiresAt: number) =>
  request('session', 'readwrite', (store) => store.put({ user, data, expiresAt }, 'active'));
export const clearCrewCache = () => request('session', 'readwrite', (store) => store.delete('active'));
export const readOutbox = (ownerId: string) =>
  request<StoredObservation[]>('outbox', 'readonly', (store) => store.index('ownerId').getAll(ownerId));
export const writeObservation = (ownerId: string, item: PendingObservation) =>
  request('outbox', 'readwrite', (store) => store.put({ ...item, ownerId }));
export const removeObservation = (id: string) => request('outbox', 'readwrite', (store) => store.delete(id));
