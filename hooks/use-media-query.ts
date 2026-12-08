"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * `true` mientras se cumpla la media query; se actualiza si cambia (rotar el
 * teléfono, activar "reducir movimiento"…). En el servidor y durante la
 * hidratación devuelve `false`.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
