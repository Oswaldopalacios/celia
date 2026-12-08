"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSeason } from "@/hooks/use-season";
import { SEASON_ATTRIBUTE } from "@/lib/season";

/** Se descarga solo en temporada: el resto del año no pesa nada. */
const Snowfall = dynamic(() => import("./snowfall"), { ssr: false });

function isPublicPage(pathname: string) {
  return (
    pathname === "/" ||
    pathname.startsWith("/platillo") ||
    pathname.startsWith("/galeria") ||
    pathname.startsWith("/ubicacion")
  );
}

/**
 * Efectos de temporada que viven por encima de las páginas (la nevada no se
 * reinicia al navegar). Las decoraciones fijas van con CSS: ver app/navidad.css.
 */
export function SeasonalEffects() {
  const season = useSeason();
  const pathname = usePathname();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // En desarrollo, el remontaje de Strict Mode limpia los atributos de <html>
  // que puso el script del <head>; aquí se reponen antes de pintar. En
  // producción el atributo ya está y esto no cambia nada.
  useLayoutEffect(() => {
    if (season) document.documentElement.setAttribute(SEASON_ATTRIBUTE, season);
  }, [season]);

  // Con "reducir movimiento" no hay nevada (ni se descarga).
  if (season !== "navidad" || reduceMotion || !isPublicPage(pathname)) return null;
  return <Snowfall />;
}
