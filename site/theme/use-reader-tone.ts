'use client';

import { useSyncExternalStore } from 'react';

export const readerTones = ['white', 'paper', 'mist', 'grey'] as const;
type ReaderTone = typeof readerTones[number];
const key = 'vctw.reader-tone.v1';
const changeEvent = 'reader-tone-change';
let session: ReaderTone = 'white';
let temporary = false;

function readTone(): ReaderTone {
  if (!temporary) {
    try {
      const stored = window.localStorage.getItem(key);
      session = readerTones.find(tone => tone === stored) ?? 'white';
    } catch { temporary = true; }
  }
  return session;
}

function subscribe(listener: () => void) {
  function changed(event: StorageEvent) { if (event.key === key || event.key === null) listener(); }
  window.addEventListener(changeEvent, listener);
  window.addEventListener('storage', changed);
  return () => { window.removeEventListener(changeEvent, listener); window.removeEventListener('storage', changed); };
}

export function useReaderTone() {
  const tone = useSyncExternalStore(subscribe, readTone, () => 'white' as const);
  const sessionOnly = useSyncExternalStore(subscribe, () => temporary, () => false);
  function setTone(next: ReaderTone) {
    session = next;
    try { window.localStorage.setItem(key, next); temporary = false; } catch { temporary = true; }
    window.dispatchEvent(new Event(changeEvent));
  }
  return { tone, setTone, temporary: sessionOnly };
}
