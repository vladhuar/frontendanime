"use client";

import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";

/**
 * Persistencia local del creador (Top N y Tier List) en IndexedDB.
 *
 * - Vive solo en el dispositivo del usuario: nada se envía al backend.
 * - IndexedDB permite guardar imágenes comprimidas sin la cuota estrecha de
 *   localStorage.
 * - Si el navegador bloquea IndexedDB (modo privado estricto, cuota), las
 *   herramientas siguen funcionando en memoria sin romper la UI.
 */

const DB_NAME = "animwhere-creator";
const DB_VERSION = 1;
const STORE_NAME = "state";
const SAVE_DEBOUNCE_MS = 350;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
}

export async function loadCreatorState(key: string): Promise<unknown> {
  const db = await openDatabase();
  if (!db) return undefined;
  try {
    return await new Promise<unknown>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    });
  } catch {
    return undefined;
  } finally {
    db.close();
  }
}

export async function saveCreatorState(key: string, value: unknown): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Cuota agotada o almacenamiento bloqueado: seguimos solo en memoria.
  } finally {
    db.close();
  }
}

/**
 * Estado React sincronizado con IndexedDB.
 * Hidrata una vez al montar y guarda con debounce tras cada cambio.
 */
export function usePersistentCreatorState<T>(
  key: string,
  createInitial: () => T,
  isValid: (value: unknown) => value is T,
): [T, (update: SetStateAction<T>) => void] {
  const [state, setState] = useState<T>(createInitial);
  const [hydrated, setHydrated] = useState(false);
  const isValidRef = useRef(isValid);

  useEffect(() => {
    isValidRef.current = isValid;
  }, [isValid]);

  useEffect(() => {
    let cancelled = false;
    void loadCreatorState(key).then((saved) => {
      if (cancelled) return;
      if (saved !== undefined && isValidRef.current(saved)) {
        setState(saved);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      void saveCreatorState(key, state);
    }, SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [hydrated, key, state]);

  const update = useCallback((next: SetStateAction<T>) => {
    setState(next);
  }, []);

  return [state, update];
}
