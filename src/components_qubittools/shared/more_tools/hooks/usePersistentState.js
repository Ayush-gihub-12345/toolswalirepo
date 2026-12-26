import { useEffect, useState } from 'react';

/**
 * Like useState, but the value is kept in this browser's local storage under `key`, so a to-do list or note is still
 * there tomorrow. It never leaves the device. If storage is blocked, it simply behaves like useState.
 */
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage is full or blocked: keep working in memory
    }
  }, [key, value]);
  return [value, setValue];
}
