import { useEffect, useRef, useState, useCallback } from "react";

type Listener<T> = (value: T) => void;

interface Store<T> {
  value: T;
  listeners: Set<Listener<T>>;
}

const stores: Map<string, Store<unknown>> = new Map();

function readFromStorage<T>(key: string, initialValue: T): T {
  if (typeof window === "undefined") return initialValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : initialValue;
  } catch (error) {
    console.error(error);
    return initialValue;
  }
}

function getStore<T>(key: string, initialValue: T): Store<T> {
  let store = stores.get(key) as Store<T> | undefined;
  if (!store) {
    store = {
      value: readFromStorage<T>(key, initialValue),
      listeners: new Set<Listener<T>>(),
    };
    stores.set(key, store as Store<unknown>);
  }
  return store;
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const store = getStore<T>(key, initialValue);
  const [value, setValueState] = useState<T>(store.value);
  const valueRef = useRef<T>(value);
  valueRef.current = value;

  useEffect(() => {
    const listener: Listener<T> = (next) => setValueState(next);
    store.listeners.add(listener);
    // Sync in case the store changed before we subscribed
    if (store.value !== valueRef.current) {
      setValueState(store.value);
    }
    return () => {
      store.listeners.delete(listener);
    };
  }, [store]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(store.value) : next;
      store.value = resolved;
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        }
      } catch (error) {
        console.error(error);
      }
      store.listeners.forEach((l) => l(resolved));
    },
    [store, key]
  );

  return [value, setValue] as const;
}
