'use client';

import { useSyncExternalStore } from 'react';

const query = '(min-width: 1200px)';
const key = 'vctw.reader-contents-pinned.v1';
const eventName = 'reader-contents-preference';
const no = () => false;

let inMemory = false;
let sessionOnly = false;

function currentPin() {
  if (!sessionOnly) {
    try { inMemory = localStorage.getItem(key) === '1'; }
    catch { sessionOnly = true; }
  }
  return inMemory;
}

function subscribePin(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) listener();
  }
  window.addEventListener(eventName, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener('storage', onStorage);
  };
}

function subscribeWidth(listener: () => void) {
  const viewport = window.matchMedia(query);
  viewport.addEventListener('change', listener);
  return () => viewport.removeEventListener('change', listener);
}

export function useReaderContentsPreference() {
  const wide = useSyncExternalStore(subscribeWidth, () => window.matchMedia(query).matches, no);
  const pinned = useSyncExternalStore(subscribePin, currentPin, no);
  function setPinned(next: boolean) {
    inMemory = next;
    try {
      if (next) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
      sessionOnly = false;
    } catch {
      sessionOnly = true;
    }
    window.dispatchEvent(new Event(eventName));
  }
  return { wide, pinned, setPinned };
}
