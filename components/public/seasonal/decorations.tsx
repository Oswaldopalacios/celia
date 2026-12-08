/**
 * Decoraciones fijas de temporada. Se renderizan siempre con el HTML y
 * app/navidad.css decide si se ven: así aparecen desde el primer pintado, sin
 * JavaScript extra y sin desajustes de hidratación. Fuera de temporada quedan
 * ocultas y sus imágenes nunca se descargan. Las luces de la barra inferior,
 * que además parpadean, están en nav-lights.tsx.
 */

type SnowCapProps = {
  /** Posición horizontal (p. ej. "left-5 right-5"); arriba ya queda apoyada sobre el borde. */
  className?: string;
  /** Nieve para superficies anchas: siempre, o solo desde `lg`. */
  wide?: "always" | "desktop";
};

/** Nieve acumulada sobre el borde superior del padre (que debe ser `relative`). */
export function SnowCap({ className = "", wide }: SnowCapProps) {
  const variant =
    wide === "always"
      ? "navidad-snowcap--wide"
      : wide === "desktop"
        ? "navidad-snowcap--wide-lg"
        : "";
  return <span aria-hidden className={`navidad-snowcap ${variant} ${className}`} />;
}

/** Gorro de Santa sobre la "a" de "Doña Celia"; el padre debe medir lo mismo que el logo. */
export function LogoSantaHat() {
  return <span aria-hidden className="navidad-hat navidad-hat--logo" />;
}

/**
 * Gorro sobre el logo que viene impreso en /landing/HeaderV3.webp y saludo en
 * el cielo. Va dentro de la portada, después de la foto: un cuadro con la
 * geometría de la foto (ver .navidad-hero-photo) permite ubicarlos en
 * coordenadas de la imagen original (2078×757).
 */
export function HeroChristmasDecor() {
  return (
    <div aria-hidden className="navidad-hero-decor">
      <div className="navidad-hero-photo">
        <span className="navidad-hat navidad-hat--hero" />
        <svg viewBox="0 0 2078 757" className="absolute inset-0 size-full overflow-visible">
          <text textAnchor="middle" className="navidad-greeting navidad-greeting--compact">
            <tspan x="615" y="168">
              ¡Felices
            </tspan>
            <tspan x="626" y="228">
              fiestas!
            </tspan>
          </text>
          <text x="470" y="212" textAnchor="middle" className="navidad-greeting navidad-greeting--wide">
            ¡Felices fiestas!
          </text>
        </svg>
      </div>
    </div>
  );
}
