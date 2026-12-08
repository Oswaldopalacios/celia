"use client";

import { Clock, MapPin, WhatsappLogo } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  PapelPicadoBanner,
  PapelPicadoEdge,
  SectionMark,
} from "@/components/public/celia-marks";
import { PublicMenuButton } from "@/components/public/menu-button";
import { HeroChristmasDecor } from "@/components/public/seasonal/decorations";
import { fadeUp, softScale } from "@/components/public/public-motion";
import { useContactSettings } from "@/hooks/use-contact";
import { whatsappUrl } from "@/lib/location";

/** Portada del menú: la fachada, papel picado y una tarjeta de bienvenida con lo esencial. */
export function MenuHeader() {
  // Sin los datos reales no se muestra nada (los valores por defecto son de ejemplo).
  const contact = useContactSettings().data;
  const hours = contact?.hours.find((item) => item.value.trim());
  const whatsapp = contact?.whatsapp.trim() ? whatsappUrl(contact.whatsapp) : null;

  return (
    <header className="relative">
      <h1 className="sr-only">
        Doña Celia Restaurante: menú de comida típica mexicana desde 1989
      </h1>

      <motion.div
        className="relative h-[250px] overflow-hidden bg-[#EAD7BD] lg:h-[min(36vw,500px)]"
        variants={softScale}
        initial="hidden"
        animate="visible"
      >
        <HeaderPhoto />
        <HeroChristmasDecor />
        {/* Sombra arriba para el papel picado y el botón; fundido a crema abajo. */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#2B170E]/35 to-transparent lg:h-32 lg:from-[#2B170E]/25" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#FAF3E6]/90 lg:h-28" />

        <PapelPicadoBanner className="absolute inset-x-0 top-0 text-white/60 lg:hidden" />

        <div className="absolute right-3 top-9 z-10 rounded-full bg-white/90 shadow-[0_6px_18px_rgba(43,23,14,0.25)] backdrop-blur-sm lg:hidden">
          <PublicMenuButton light={false} />
        </div>

        <PapelPicadoEdge color="#FAF3E6" className="absolute inset-x-0 bottom-0" />
      </motion.div>

      <motion.div
        className="relative z-10 -mt-6 px-4 lg:-mt-9 lg:px-8"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.15 }}
      >
        <div className="relative flex items-center gap-3 overflow-hidden rounded-[22px] bg-white px-4 pb-3 pt-3.5 shadow-[0_14px_32px_-14px_rgba(58,34,24,0.3)] ring-1 ring-[#3A2218]/6 lg:mx-auto lg:max-w-4xl lg:gap-6 lg:px-7 lg:pb-4 lg:pt-5">
          {/* Franja tricolor arriba, como el borde de la carta impresa. */}
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-1">
            <span className="flex-1 bg-[#2F6B3A]" />
            <span className="flex-1 bg-[#E9A83B]" />
            <span className="flex-1 bg-[#C62A1E]" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#C62A1E] lg:text-[11px]">
              <SectionMark className="h-2 w-5" />
              Desde 1989
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-tight text-[#3A2218] lg:text-[24px]">
              Comida tradicional mexicana
            </p>
            {hours ? (
              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-tight text-[#7A6254] lg:mt-1 lg:text-[13.5px]">
                <Clock size={14} weight="duotone" className="shrink-0 text-[#E9A83B]" />
                <span className="truncate">
                  <span className="font-bold text-[#3A2218]">{hours.label}</span>
                  {hours.label ? " · " : ""}
                  {hours.value}
                </span>
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/ubicacion/como-llegar"
              aria-label="Cómo llegar"
              className="inline-flex size-10 items-center justify-center gap-1.5 rounded-full bg-[#3A2218] text-[13px] font-bold text-white transition hover:bg-[#2B170E] active:scale-[0.96] lg:h-11 lg:w-auto lg:px-5"
            >
              <MapPin size={18} weight="fill" />
              <span className="hidden lg:inline">Cómo llegar</span>
            </Link>
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex size-10 items-center justify-center gap-1.5 rounded-full bg-[#25D366]/12 text-[13px] font-bold text-[#1E8E4A] ring-1 ring-[#25D366]/30 transition hover:bg-[#25D366]/20 active:scale-[0.96] lg:h-11 lg:w-auto lg:px-5"
              >
                <WhatsappLogo size={19} weight="fill" />
                <span className="hidden lg:inline">WhatsApp</span>
              </a>
            ) : null}
          </div>
        </div>
      </motion.div>
    </header>
  );
}

function HeaderPhoto() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/landing/HeaderV3.webp"
      alt="Fachada del restaurante Doña Celia"
      onError={() => setFailed(true)}
      className="absolute inset-0 size-full object-cover object-[center_30%] lg:object-[center_28%]"
    />
  );
}
