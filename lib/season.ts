/**
 * Temporadas festivas del sitio público.
 *
 * La temporada se decide en el navegador, no en el servidor: las páginas públicas
 * se sirven estáticas o con ISR, y si se decidiera al generarlas el tema quedaría
 * congelado con la fecha del último build. Un script en el <head> marca
 * <html data-season="..."> antes del primer pintado (sin parpadeo); todo lo
 * decorativo cuelga de ese atributo en app/navidad.css.
 */

export type Season = "navidad";

export const SEASON_ATTRIBUTE = "data-season";

/**
 * Temporada vigente según la hora del restaurante (Zihuatanejo usa la hora del
 * centro de México). Para revisar el tema fuera de fecha: `?navidad=1` lo
 * enciende y `?navidad=0` lo apaga.
 *
 * Se serializa con `toString()` para el script del <head>, así que debe ser
 * autocontenida: nada de imports ni constantes del módulo aquí dentro.
 */
export function detectSeason(): Season | null {
  try {
    const preview = new URLSearchParams(window.location.search).get("navidad");
    if (preview === "1") return "navidad";
    if (preview === "0") return null;

    const month = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Mexico_City",
      month: "numeric",
    }).format(new Date());
    return month === "12" ? "navidad" : null;
  } catch {
    return null;
  }
}

/** Script en línea para el <head> del layout raíz. */
export function seasonScript() {
  return `(function(){var s=(${detectSeason.toString()})();if(s)document.documentElement.setAttribute(${JSON.stringify(SEASON_ATTRIBUTE)},s)})()`;
}
