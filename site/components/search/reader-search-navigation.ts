type PendingSearch = { source: string; destination: string; query?: string; expiry: number };
let pending: PendingSearch | undefined;

export function startReaderSearchNavigation(source: string, destination: string) {
  pending = { source, destination, expiry: Date.now() + 10_000 };
}

export function keepReaderSearchOpen(source: string, query: string) {
  if (pending?.source === source && pending.expiry > Date.now()) pending.query = query;
}

export function takeReaderSearchAt(destination: string) {
  if (pending?.destination !== destination || pending.expiry <= Date.now()) return undefined;
  const { query } = pending;
  pending = undefined;
  return query;
}
