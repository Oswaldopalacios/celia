"use client";

import { useSyncExternalStore } from "react";
import { detectSeason, type Season } from "@/lib/season";

let cached: Season | null | undefined;

/** La temporada no cambia mientras la página está abierta: se calcula una vez. */
function readSeason() {
  if (cached === undefined) cached = detectSeason();
  return cached;
}

const subscribeNoop = () => () => {};

/**
 * Temporada activa en el cliente. En el servidor y durante la hidratación es
 * `null`, así que lo que dependa de ella aparece justo después de hidratar.
 * Para decoraciones que deben verse desde el primer pintado, usa las clases de
 * app/navidad.css en lugar de este hook.
 */
export function useSeason(): Season | null {
  return useSyncExternalStore(subscribeNoop, readSeason, () => null);
}
