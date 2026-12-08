"use client";

import { useLayoutEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./snowfall.module.css";

type Flake = {
  left: number;
  size: number;
  opacity: number;
  /** Milisegundos por caída. */
  duration: number;
  /** Negativo: el copo ya va cayendo al montar, la pantalla no arranca vacía. */
  delay: number;
  drift: number;
  crystal: boolean;
};

const FLAKE_COUNT = 44;
/** En pantallas chicas, menos copos: el menú se tiene que poder leer. */
const FLAKE_COUNT_COMPACT = 26;

/** Vaivén de cada copo: amplitud (px), vaivenes por caída, fase y giro total. */
const DRIFTS = [
  { amplitude: 14, cycles: 2, phase: 0, spin: 180 },
  { amplitude: 24, cycles: 1.5, phase: Math.PI / 2, spin: -240 },
  { amplitude: 9, cycles: 3, phase: Math.PI, spin: 120 },
];

/** Caída + vaivén + giro en una sola pista de transform: una capa por copo. */
const DRIFT_KEYFRAMES: Keyframe[][] = DRIFTS.map(({ amplitude, cycles, phase, spin }) =>
  Array.from({ length: 17 }, (_, step) => {
    const t = step / 16;
    const x = amplitude * Math.sin(2 * Math.PI * cycles * t + phase);
    const y = -8 + 112 * t;
    return {
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}vh, 0) rotate(${Math.round(spin * t)}deg)`,
    };
  }),
);

/** PRNG determinista (mulberry32): copos variados sin Math.random en el render. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

function makeFlakes(): Flake[] {
  const random = seeded(1225);
  return Array.from({ length: FLAKE_COUNT }, (_, index) => {
    // 0 = al fondo (chico, lento, tenue) · 1 = al frente.
    const depth = random();
    const crystal = index % 6 === 2;
    const duration = Math.round((17 - depth * 7 + random() * 3) * 1000);
    return {
      left: round(random() * 100),
      size: round(crystal ? 9 + depth * 5 : 3 + depth * 5),
      opacity: round(crystal ? 0.95 : 0.7 + depth * 0.3),
      duration,
      delay: -Math.round(random() * duration),
      drift: index % DRIFTS.length,
      crystal,
    };
  });
}

const FLAKES = makeFlakes();

export default function Snowfall() {
  const layerRef = useRef<HTMLDivElement>(null);
  const compact = useMediaQuery("(max-width: 767px)");
  const count = compact ? FLAKE_COUNT_COMPACT : FLAKE_COUNT;

  // Web Animations en lugar de @keyframes: React escucha `animationiteration`
  // en todo el documento y, con animaciones CSS infinitas, el navegador tiene
  // que despertar al hilo principal en cada vuelta de cada copo. Así corren
  // completas en el compositor. Arrancan antes del primer pintado.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const animations = Array.from(layer.children, (element, index) => {
      const flake = FLAKES[index]!;
      return element.animate(DRIFT_KEYFRAMES[flake.drift]!, {
        duration: flake.duration,
        delay: flake.delay,
        iterations: Infinity,
        easing: "linear",
      });
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [count]);

  return (
    <div ref={layerRef} aria-hidden className={styles.layer}>
      {FLAKES.slice(0, count).map((flake, index) => (
        <span
          key={index}
          className={flake.crystal ? `${styles.flake} ${styles.crystal}` : styles.flake}
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
