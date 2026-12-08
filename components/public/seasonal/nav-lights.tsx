"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSeason } from "@/hooks/use-season";

const BULB_COLORS = ["#FF4D5A", "#FFC53D", "#3DDC84", "#4FC3F7", "#FF6FB5"];

/**
 * Distancia de cada foco al centro de la barra (px). El festón de
 * PapelPicadoEdge tiene bultos de 16px centrados, así que cada 48px cae en un
 * valle, el mismo del mosaico de snow-scallop.svg donde no hay gotas.
 */
const BULB_OFFSETS = [-168, -120, -72, -24, 24, 72, 120, 168];

const TWINKLE_MS = 2400;

/**
 * Serie de luces y nieve sobre el festón de la barra inferior (móvil). Se ve
 * por CSS (`navidad-only`) desde el primer pintado; aquí solo se enciende el
 * parpadeo.
 */
export function NavSnowAndLights() {
  const lightsRef = useRef<HTMLSpanElement>(null);
  const season = useSeason();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // La barra inferior es `lg:hidden`. Una animación sobre algo oculto ya no
  // puede ir al compositor y el navegador la recalcularía en cada cuadro.
  const navVisible = useMediaQuery("(width < 64rem)");
  const twinkle = season === "navidad" && navVisible && !reduceMotion;

  // Web Animations en lugar de @keyframes: React escucha `animationiteration`
  // en todo el documento y, con animaciones CSS infinitas, el navegador tiene
  // que despertar al hilo principal en cada vuelta. Estas corren completas en
  // el compositor (solo cambia la opacidad del brillo).
  useEffect(() => {
    const lights = lightsRef.current;
    if (!twinkle || !lights) return;
    const animations = Array.from(
      lights.querySelectorAll<HTMLElement>(".navidad-glow"),
      (glow, index) =>
        glow.animate([{ opacity: 0.18 }, { opacity: 0.75 }], {
          duration: TWINKLE_MS,
          delay: -((index * 530) % TWINKLE_MS),
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out",
        }),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [twinkle]);

  return (
    <div aria-hidden className="navidad-only pointer-events-none absolute inset-0">
      <span ref={lightsRef} className="navidad-lights">
        {BULB_OFFSETS.map((offset, index) => (
          <span
            key={offset}
            className="navidad-bulb"
            style={
              {
                left: `calc(50% + ${offset}px)`,
                "--bulb": BULB_COLORS[index % BULB_COLORS.length],
              } as CSSProperties
            }
          >
            <span className="navidad-glow" />
          </span>
        ))}
      </span>
      <span className="navidad-snow-scallop" />
    </div>
  );
}
