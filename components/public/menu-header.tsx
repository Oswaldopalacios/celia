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
        className="relative h-[330px] overflow-hidden bg-[#EAD7BD] lg:h-[min(50vw,640px)]"
        variants={softScale}
        initial="hidden"
        animate="visible"
      >
        <HeaderPhoto />
        {/* Sombra arriba para el papel picado y el botón; fundido a crema abajo. */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#2B170E]/35 to-transparent lg:h-40 lg:from-[#2B170E]/25" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#FAF3E6]/90 lg:h-48" />

        <PapelPicadoBanner className="absolute inset-x-0 top-0 text-white/60 lg:hidden" />

        <div className="absolute right-3 top-10 z-10 rounded-full bg-white/90 shadow-[0_6px_18px_rgba(43,23,14,0.25)] backdrop-blur-sm lg:hidden">
          <PublicMenuButton light={false} />
        </div>

        <PapelPicadoEdge color="#FAF3E6" className="absolute inset-x-0 bottom-0" />
      </motion.div>

      <motion.div
        className="relative z-10 -mt-7 px-4 lg:-mt-14 lg:px-8"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.15 }}
      >
        <div className="relative overflow-hidden rounded-[28px] bg-white px-5 pb-5 pt-5 shadow-[0_18px_40px_-12px_rgba(58,34,24,0.28)] ring-1 ring-[#3A2218]/6 lg:mx-auto lg:grid lg:max-w-5xl lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10 lg:px-9 lg:py-7">
          {/* Franja tricolor arriba, como el borde de la carta impresa. */}
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-1.5">
            <span className="flex-1 bg-[#2F6B3A]" />
            <span className="flex-1 bg-[#E9A83B]" />
            <span className="flex-1 bg-[#C62A1E]" />
          </div>

          <div className="text-center lg:text-left">
            <p className="flex items-center justify-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#C62A1E] lg:justify-start lg:text-[12px]">
              <SectionMark className="h-2.5 w-6" />
              Desde 1989
              <SectionMark className="h-2.5 w-6 lg:hidden" />
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-[26px] font-semibold leading-[1.1] text-[#3A2218] lg:text-[34px]">
              Comida tradicional mexicana
            </p>
            <p className="mt-1 font-[family-name:var(--font-script)] text-[17px] leading-tight text-[#2F6B3A] lg:text-[21px]">
              Con el sazón de Doña Celia
            </p>
          </div>

          <div className="mt-4 border-t border-dashed border-[#3A2218]/12 pt-4 lg:mt-0 lg:min-w-[300px] lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            {hours ? (
              <p className="flex items-center justify-center gap-2 text-[13px] text-[#7A6254] lg:justify-start lg:text-[14px]">
                <Clock size={16} weight="duotone" className="shrink-0 text-[#E9A83B]" />
                <span>
                  <span className="font-bold text-[#3A2218]">{hours.label}</span>
                  {hours.label ? " · " : ""}
                  {hours.value}
                </span>
              </p>
            ) : null}

            <div className={`grid gap-2 ${hours ? "mt-3" : ""} ${whatsapp ? "grid-cols-2" : "grid-cols-1"}`}>
              <Link
                href="/ubicacion/como-llegar"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#3A2218] text-[13px] font-bold text-white transition hover:bg-[#2B170E] active:scale-[0.98]"
              >
                <MapPin size={17} weight="fill" />
                Cómo llegar
              </Link>
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#25D366]/12 text-[13px] font-bold text-[#1E8E4A] ring-1 ring-[#25D366]/30 transition hover:bg-[#25D366]/20 active:scale-[0.98]"
                >
                  <WhatsappLogo size={18} weight="fill" />
                  WhatsApp
                </a>
              ) : null}
            </div>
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
