"use client";

import {
  CaretDoubleRight,
  CaretLeft,
  CaretRight,
  HandSwipeRight,
  MagnifyingGlass,
  Star,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CategoryGlyph } from "@/components/public/category-glyph";
import { PublicMenuButton } from "@/components/public/menu-button";
import { AddToOrderButton } from "@/components/public/order/order-stepper";
import { PortionPrices } from "@/components/public/order/portion-picker";
import { PublicFrame } from "@/components/public/public-frame";
import {
  fadeUp,
  softScale,
  staggerFast,
  staggerSoft,
} from "@/components/public/public-motion";
import { ProductImage } from "@/components/ui/product-image";
import { SectionMark } from "@/components/public/celia-marks";
import { useCategories, useProducts } from "@/hooks/use-products";
import { resolveCategoryIcon } from "@/lib/category-icons";
import type { Product, ProductCategory, ProductType } from "@/lib/types";

type MenuSection = {
  category: ProductCategory;
  products: Product[];
};

const MENU_TAB_STORAGE_KEY = "dona-celia:menu-tab";
const FEATURED_AUTOPLAY_MS = 4500;

function categoryKind(category?: ProductCategory | null): ProductType {
  return category?.kind === "bebidas" ? "bebidas" : "comida";
}

function matchesSearch(product: Product, term: string) {
  if (!term) return true;
  return (
    product.name.toLowerCase().includes(term) ||
    (product.description ?? "").toLowerCase().includes(term) ||
    (product.category?.title ?? "").toLowerCase().includes(term)
  );
}

function readStoredTab(): ProductType {
  try {
    return window.sessionStorage.getItem(MENU_TAB_STORAGE_KEY) === "bebidas"
      ? "bebidas"
      : "comida";
  } catch {
    return "comida";
  }
}

function storeTab(tab: ProductType) {
  try {
    window.sessionStorage.setItem(MENU_TAB_STORAGE_KEY, tab);
  } catch {
    // Sin almacenamiento (modo privado): el tab simplemente no se recuerda.
  }
}

/** Borde inferior de la barra de categorías ya fija (aunque aún no lo esté). */
function stuckNavBottom(nav: HTMLElement | null) {
  if (!nav) return 0;
  const stickyTop = Number.parseFloat(getComputedStyle(nav).top) || 0;
  return stickyTop + nav.offsetHeight;
}

const subscribeNoop = () => () => {};

export function MenuHome() {
  const productsQuery = useProducts();
  const categoriesQuery = useCategories();
  const [search, setSearch] = useState("");
  /** null = el visitante aún no elige; se usa el tab guardado en esta sesión. */
  const [chosenTab, setTab] = useState<ProductType | null>(null);
  const storedTab = useSyncExternalStore(
    subscribeNoop,
    readStoredTab,
    () => "comida" as const,
  );
  const tab = chosenTab ?? storedTab;
  const [activeId, setActiveId] = useState<string | null>(null);

  const navRef = useRef<HTMLDivElement>(null);
  const menuTopRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  /** Mientras dura el scroll por clic en una categoría, no recalcular la activa. */
  const spyLockUntil = useRef(0);

  const products = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);
  // La API ya las entrega en el orden definido en el panel.
  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  );
  const loading = productsQuery.isLoading || categoriesQuery.isLoading;
  const term = search.trim().toLowerCase();

  const sectionsByKind = useMemo(() => {
    const build = (kind: ProductType) =>
      categories
        .filter((category) => categoryKind(category) === kind)
        .map((category) => ({
          category,
          products: products.filter(
            (product) =>
              product.category?._id === category._id &&
              matchesSearch(product, term),
          ),
        }))
        .filter((section) => section.products.length > 0);
    return { comida: build("comida"), bebidas: build("bebidas") };
  }, [categories, products, term]);

  const hasDrinks = useMemo(
    () => categories.some((category) => categoryKind(category) === "bebidas"),
    [categories],
  );
  const activeTab: ProductType = hasDrinks ? tab : "comida";
  const otherTab: ProductType = activeTab === "comida" ? "bebidas" : "comida";
  const sections = sectionsByKind[activeTab];
  const otherMatches = term
    ? sectionsByKind[otherTab].reduce((total, s) => total + s.products.length, 0)
    : 0;

  const featured = useMemo(() => {
    if (term) return [];
    return products.filter((product) => product.isFeatured);
  }, [products, term]);

  // Scroll-spy: la categoría activa es la última cuya sección ya pasó bajo la barra fija.
  useEffect(() => {
    if (sections.length === 0) return;
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (Date.now() < spyLockUntil.current) return;
        const offset = stuckNavBottom(navRef.current) + 16;
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;

        let current = sections[0]!.category._id;
        if (atBottom) {
          current = sections[sections.length - 1]!.category._id;
        } else {
          for (const section of sections) {
            const el = sectionRefs.current.get(section.category._id);
            if (el && el.getBoundingClientRect().top - offset <= 0) {
              current = section.category._id;
            }
          }
        }
        setActiveId(current);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  const scrollToMenuTop = () => {
    const el = menuTopRef.current;
    if (!el) return;
    const desktopNav = window.matchMedia("(min-width: 1024px)").matches ? 92 : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - desktopNav;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  };

  const changeTab = (next: ProductType) => {
    if (next === activeTab) return;
    setTab(next);
    storeTab(next);
    setActiveId(null);
    scrollToMenuTop();
  };

  const selectCategory = (id: string) => {
    const el = sectionRefs.current.get(id);
    if (!el) return;
    setActiveId(id);
    spyLockUntil.current = Date.now() + 900;
    const top =
      el.getBoundingClientRect().top +
      window.scrollY -
      stuckNavBottom(navRef.current) -
      8;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const registerSection = (id: string) => (el: HTMLElement | null) => {
    if (el) sectionRefs.current.set(id, el);
    else sectionRefs.current.delete(id);
  };

  return (
    <PublicFrame>
      <header className="relative">
        <h1 className="sr-only">
          Doña Celia Restaurante: menú de comida típica mexicana desde 1989
        </h1>
        <motion.div
          className="relative h-[236px] overflow-hidden bg-[#EAD7BD] lg:h-[min(52vw,620px)]"
          variants={softScale}
          initial="hidden"
          animate="visible"
        >
          <HeaderPhoto />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FAF3E6]" />
          <div className="absolute right-3 top-4 z-10 lg:hidden">
            <PublicMenuButton light={false} />
          </div>
        </motion.div>

        <motion.div
          className="relative z-10 -mt-5 px-5 lg:-mt-8 lg:mx-auto lg:max-w-2xl lg:px-8"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.12 }}
        >
          <label className="flex h-12 items-center gap-3 rounded-full bg-white px-4 shadow-[0_8px_24px_rgba(58,34,24,0.08)] ring-1 ring-[#3A2218]/6 lg:h-14 lg:px-5">
            <MagnifyingGlass size={18} className="text-[#B09A89]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar platillos..."
              className="w-full bg-transparent text-[14px] text-[#3A2218] outline-none placeholder:text-[#B09A89] lg:text-[15px] [&::-webkit-search-cancel-button]:hidden"
              aria-label="Buscar platillos"
            />
          </label>
        </motion.div>
      </header>

      {!loading && featured.length > 0 ? (
        <motion.section
          className="mt-6 px-5 lg:mx-auto lg:mt-10 lg:max-w-6xl lg:px-8"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
        >
          <SectionHeading title="Platillos destacados" href="#menu" />
          <div className="mt-3 lg:mt-5">
            <FeaturedCarousel products={featured} />
          </div>
        </motion.section>
      ) : null}

      <div id="menu" ref={menuTopRef} className="scroll-mt-[92px]" />

      {hasDrinks && !loading ? (
        <MenuTypeTabs value={activeTab} onChange={changeTab} />
      ) : null}

      {!loading && sections.length > 0 ? (
        <div
          ref={navRef}
          className="sticky top-0 z-30 mt-4 bg-[#FAF3E6]/95 backdrop-blur-sm lg:top-[86px] lg:mt-6"
        >
          <CategoryNav
            sections={sections}
            activeId={activeId}
            onSelect={selectCategory}
          />
        </div>
      ) : null}

      {loading ? (
        <MenuSkeleton />
      ) : productsQuery.isError ? (
        <p className="px-6 py-16 text-center text-sm text-[#7A6254]">
          No pudimos cargar el menú. Intenta de nuevo.
        </p>
      ) : products.length === 0 ? (
        <p className="px-6 py-16 text-center text-sm text-[#7A6254]">
          El menú se está preparando. Vuelve pronto.
        </p>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <section className="mt-6 px-5 pb-4 lg:mx-auto lg:mt-10 lg:max-w-6xl lg:px-8 lg:pb-8">
              {sections.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#7A6254]">
                  <p>
                    {term
                      ? `No encontramos ${activeTab === "bebidas" ? "bebidas" : "platillos"} con esa búsqueda.`
                      : activeTab === "bebidas"
                        ? "Todavía no hay bebidas en el menú."
                        : "Todavía no hay platillos en el menú."}
                  </p>
                  {otherMatches > 0 ? (
                    <button
                      type="button"
                      onClick={() => changeTab(otherTab)}
                      className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#C62A1E] shadow-[0_6px_16px_rgba(58,34,24,0.08)] ring-1 ring-[#3A2218]/8"
                    >
                      Ver {otherMatches}{" "}
                      {otherMatches === 1 ? "resultado" : "resultados"} en{" "}
                      {otherTab === "bebidas" ? "Bebidas" : "Comida"}
                      <CaretRight size={12} weight="bold" />
                    </button>
                  ) : null}
                </div>
              ) : (
                <motion.div
                  className="space-y-8 lg:space-y-12"
                  variants={staggerSoft}
                  initial="hidden"
                  animate="visible"
                >
                  {sections.map((section) => (
                    <MenuSectionBlock
                      key={section.category._id}
                      section={section}
                      sectionRef={registerSection(section.category._id)}
                    />
                  ))}
                </motion.div>
              )}
            </section>
          </motion.div>
        </AnimatePresence>
      )}
    </PublicFrame>
  );
}

/** Tabs principales: Comida | Bebidas. */
function MenuTypeTabs({
  value,
  onChange,
}: {
  value: ProductType;
  onChange: (value: ProductType) => void;
}) {
  const tabs: { id: ProductType; label: string; icon: "fork-knife" | "pint-glass" }[] = [
    { id: "comida", label: "Comida", icon: "fork-knife" },
    { id: "bebidas", label: "Bebidas", icon: "pint-glass" },
  ];

  return (
    <div className="relative z-10 mt-7 px-5 lg:mx-auto lg:mt-12 lg:max-w-md lg:px-8">
      <div
        role="tablist"
        aria-label="Tipo de menú"
        className="grid grid-cols-2 rounded-full bg-white p-1 shadow-[0_8px_24px_rgba(58,34,24,0.08)] ring-1 ring-[#3A2218]/6"
      >
        {tabs.map((tab) => {
          const active = value === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={`relative flex items-center justify-center gap-2 rounded-full py-2.5 font-[family-name:var(--font-display)] text-[16px] font-semibold transition-colors ${
                active ? "text-white" : "text-[#3A2218] hover:text-[#C62A1E]"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="menu-type-pill"
                  className="absolute inset-0 rounded-full bg-[#C62A1E] shadow-[0_6px_18px_rgba(198,42,30,0.28)]"
                  transition={{ type: "spring", damping: 26, stiffness: 320 }}
                />
              ) : null}
              <CategoryGlyph
                icon={tab.icon}
                className="relative z-10 size-[18px]"
                weight={active ? "fill" : "regular"}
              />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Barra fija de categorías: salta a cada sección y sigue el scroll. */
function CategoryNav({
  sections,
  activeId,
  onSelect,
}: {
  sections: MenuSection[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  /** El cliente ya deslizó la barra: deja de mostrarle la pista. */
  const [explored, setExplored] = useState(false);
  const peekedRef = useRef(false);
  const markExplored = () => setExplored(true);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(max > 4 && el.scrollLeft < max - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [sections]);

  // Centra la categoría activa. Solo mueve el carrusel, nunca la página.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !activeId) return;
    const chip = el.querySelector<HTMLElement>(`[data-nav-id="${activeId}"]`);
    if (!chip) return;
    el.scrollTo({
      left: chip.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2,
      behavior: "smooth",
    });
  }, [activeId]);

  // Una sola vez: la barra se asoma a la izquierda y regresa, para que se note que se desliza.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !canScrollRight || peekedRef.current || el.scrollLeft > 4) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    peekedRef.current = true;

    const timers = [
      window.setTimeout(() => el.scrollTo({ left: 72, behavior: "smooth" }), 900),
      window.setTimeout(() => el.scrollTo({ left: 0, behavior: "smooth" }), 1500),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [canScrollRight]);

  const nudge = (direction: -1 | 1) => {
    markExplored();
    scrollerRef.current?.scrollBy({ left: direction * 160, behavior: "smooth" });
  };

  const showHint = canScrollRight && !canScrollLeft && !explored;

  // La pista es un empujón, no algo fijo: se va sola después de unos segundos.
  useEffect(() => {
    if (!showHint) return;
    const timer = window.setTimeout(() => setExplored(true), 5000);
    return () => window.clearTimeout(timer);
  }, [showHint]);

  return (
    <nav
      aria-label="Categorías del menú"
      className="relative border-y border-[#3A2218]/8 lg:mx-auto lg:max-w-6xl lg:rounded-full lg:border lg:px-2"
    >
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FAF3E6] to-transparent transition-opacity lg:left-2 ${
          canScrollLeft ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FAF3E6] to-transparent transition-opacity lg:right-2 ${
          canScrollRight ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden
      />
      {canScrollLeft ? (
        <button
          type="button"
          onClick={() => nudge(-1)}
          className="absolute left-1.5 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-[#3A2218] shadow-[0_6px_16px_rgba(58,34,24,0.16)] ring-1 ring-[#3A2218]/8"
          aria-label="Ver categorías anteriores"
        >
          <CaretLeft size={14} weight="bold" />
        </button>
      ) : null}
      {canScrollRight ? (
        <motion.button
          type="button"
          onClick={() => nudge(1)}
          animate={explored ? { x: 0 } : { x: [0, 4, 0] }}
          transition={
            explored
              ? { duration: 0.2 }
              : { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute right-1.5 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-[#C62A1E] text-white shadow-[0_6px_16px_rgba(198,42,30,0.28)]"
          aria-label="Ver más categorías"
        >
          <CaretRight size={14} weight="bold" />
        </motion.button>
      ) : null}

      {/* Pista flotante: no empuja el contenido y se va en cuanto deslizan. */}
      <AnimatePresence>
        {showHint ? (
          <motion.div
            key="swipe-hint"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute right-3 top-full z-20 mt-1.5 flex items-center gap-1.5 rounded-full bg-[#3A2218] py-1 pl-2.5 pr-2 font-[family-name:var(--font-nunito)] text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(58,34,24,0.25)] lg:hidden"
            aria-hidden
          >
            <HandSwipeRight size={14} weight="fill" />
            Desliza para ver más
            <motion.span
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
              className="grid"
            >
              <CaretDoubleRight size={11} weight="bold" />
            </motion.span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        ref={scrollerRef}
        onPointerDown={markExplored}
        onWheel={markExplored}
        className="flex gap-1.5 overflow-x-auto overscroll-x-contain px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] lg:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {sections.map(({ category }) => {
          const active = category._id === activeId;
          return (
            <button
              key={category._id}
              type="button"
              data-nav-id={category._id}
              onClick={() => onSelect(category._id)}
              aria-current={active ? "true" : undefined}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-[family-name:var(--font-nunito)] text-[14px] font-semibold transition active:scale-[0.97] lg:text-[15px] ${
                active ? "text-white" : "text-[#3A2218] hover:bg-white"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="category-pill"
                  className="absolute inset-0 rounded-full bg-[#C62A1E]"
                  transition={{ type: "spring", damping: 30, stiffness: 380 }}
                />
              ) : null}
              <CategoryGlyph
                icon={resolveCategoryIcon(category)}
                className={`relative z-10 size-[18px] ${active ? "text-white" : "text-[#3A2218]/60"}`}
                weight={active ? "fill" : "regular"}
              />
              <span className="relative z-10 whitespace-nowrap">{category.title}</span>
            </button>
          );
        })}
        <span className="w-2 shrink-0 lg:hidden" aria-hidden />
      </div>
    </nav>
  );
}

function MenuSectionBlock({
  section,
  sectionRef,
}: {
  section: MenuSection;
  sectionRef?: (el: HTMLElement | null) => void;
}) {
  const { category, products } = section;
  const headingId = `seccion-${category._id}`;

  return (
    <motion.section ref={sectionRef} aria-labelledby={headingId} variants={fadeUp}>
      <div className="mb-3 flex items-center gap-2 border-b border-[#3A2218]/8 pb-2.5 text-[#3A2218]">
        <CategoryGlyph
          icon={resolveCategoryIcon(category)}
          className="size-5 text-[#C62A1E]"
          weight="fill"
        />
        <h2
          id={headingId}
          className="font-[family-name:var(--font-display)] text-[15px] font-bold uppercase tracking-[0.08em] lg:text-[16px]"
        >
          {category.title}
        </h2>
        <span className="rounded-full bg-[#3A2218]/8 px-2 py-0.5 text-[10px] font-bold">
          {products.length}
        </span>
      </div>
      <motion.div
        className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0"
        variants={staggerFast}
      >
        {products.map((product) => (
          <motion.div key={product._id} variants={fadeUp}>
            <MenuRow product={product} />
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
}

function FeaturedCarousel({ products }: { products: Product[] }) {
  const [rawIndex, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const count = products.length;
  // Si la lista se achica, se queda en el último destacado que sí existe.
  const index = count === 0 ? 0 : Math.min(rawIndex, count - 1);

  const goTo = (next: number, dir: number) => {
    if (count <= 1) return;
    setDirection(dir);
    setIndex(((next % count) + count) % count);
  };

  const advance = useEffectEvent(() => goTo(index + 1, 1));

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = window.setInterval(() => advance(), FEATURED_AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, count, index]);

  if (count === 0) return null;

  const product = products[index] ?? products[0];

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="relative overflow-hidden rounded-[22px]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={product._id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <FeaturedCard product={product} horizontal highlight />
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 ? (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-10 hidden items-center justify-between px-2 lg:flex">
            <button
              type="button"
              onClick={() => goTo(index - 1, -1)}
              className="pointer-events-auto grid size-10 place-items-center rounded-full bg-white/95 text-[#3A2218] shadow-[0_8px_20px_rgba(58,34,24,0.14)] transition hover:text-[#C62A1E]"
              aria-label="Platillo destacado anterior"
            >
              <CaretLeft size={18} weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1, 1)}
              className="pointer-events-auto grid size-10 place-items-center rounded-full bg-white/95 text-[#3A2218] shadow-[0_8px_20px_rgba(58,34,24,0.14)] transition hover:text-[#C62A1E]"
              aria-label="Siguiente platillo destacado"
            >
              <CaretRight size={18} weight="bold" />
            </button>
          </div>

          <div
            className="mt-3 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Platillos destacados"
          >
            {products.map((item, itemIndex) => {
              const active = itemIndex === index;
              return (
                <button
                  key={item._id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Ver ${item.name}`}
                  onClick={() => goTo(itemIndex, itemIndex > index ? 1 : -1)}
                  className={`h-2 rounded-full transition-all ${
                    active
                      ? "w-6 bg-[#C62A1E]"
                      : "w-2 bg-[#3A2218]/20 hover:bg-[#3A2218]/35"
                  }`}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex items-center gap-2">
        <SectionMark className="h-3 w-7 text-[#C62A1E]" />
        <h2 className="font-[family-name:var(--font-display)] text-[13px] font-bold uppercase tracking-[0.14em] text-[#3A2218] lg:text-[15px]">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#C62A1E]"
        >
          Ver todos
          <CaretRight size={12} weight="bold" />
        </Link>
      ) : null}
    </div>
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
      className="absolute inset-0 size-full object-cover object-center lg:object-[center_28%]"
    />
  );
}

function FeaturedCard({
  product,
  horizontal = false,
  highlight = false,
  className = "",
}: {
  product: Product;
  horizontal?: boolean;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={`/platillo/${product._id}`}
      className={`block overflow-hidden rounded-[22px] bg-white shadow-[0_10px_28px_rgba(58,34,24,0.08)] transition-shadow lg:hover:shadow-[0_16px_36px_rgba(58,34,24,0.12)] ${
        horizontal ? "lg:mx-auto lg:flex lg:max-w-4xl" : ""
      } ${className}`}
    >
      <div
        className={`relative aspect-[16/10] ${
          horizontal ? "lg:aspect-auto lg:h-[280px] lg:w-[52%] lg:shrink-0" : ""
        }`}
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          productType={product.productType}
          fill
          className="object-cover"
          sizes={
            horizontal
              ? "(min-width: 1024px) 520px, 400px"
              : "(min-width: 1024px) 360px, 400px"
          }
        />
        {highlight ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#C62A1E] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
            <Star size={11} weight="fill" />
            Destacado
          </span>
        ) : null}
      </div>
      <div
        className={`px-4 pb-4 pt-3 ${
          horizontal
            ? "lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-8"
            : ""
        }`}
      >
        <h2 className="font-[family-name:var(--font-display)] text-[22px] font-semibold leading-tight text-[#3A2218] lg:text-[24px]">
          {product.name}
        </h2>
        {product.description?.trim() ? (
          <p className="mt-1 line-clamp-2 text-[13px] font-normal leading-5 text-[#7A6254] lg:text-[15px] lg:leading-6">
            {product.description}
          </p>
        ) : null}
        <div className="mt-2">
          <PortionPrices product={product} size="lg" />
        </div>
      </div>
    </Link>
  );
}

function MenuRow({ product }: { product: Product }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-[22px] bg-white p-2.5 pr-3 shadow-[0_8px_24px_rgba(58,34,24,0.06)] transition-shadow lg:p-3 lg:hover:shadow-[0_12px_28px_rgba(58,34,24,0.1)] ${
        product.isSoldOut ? "opacity-70" : ""
      }`}
    >
      <Link
        href={`/platillo/${product._id}`}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="relative size-[74px] shrink-0 overflow-hidden rounded-[16px] bg-[#F1E3CB] lg:size-[88px]">
          <ProductImage
            src={product.image}
            alt={product.name}
            productType={product.productType}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 88px, 74px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-[family-name:var(--font-display)] truncate text-[16px] font-semibold text-[#3A2218] lg:text-[18px]">
            {product.name}
          </h3>
          {product.description?.trim() ? (
            <p className="mt-0.5 line-clamp-2 text-[12.5px] font-normal leading-5 text-[#7A6254]">
              {product.description}
            </p>
          ) : null}
          <div className="mt-1">
            <PortionPrices product={product} />
          </div>
        </div>
      </Link>
      <div className="shrink-0 self-end pb-0.5">
        <AddToOrderButton product={product} />
      </div>
    </div>
  );
}

function MenuSkeleton() {
  return (
    <div className="mt-6 space-y-4 px-5 lg:mx-auto lg:max-w-6xl lg:px-8">
      <div className="h-[220px] animate-pulse rounded-[22px] bg-white/80 lg:h-[280px]" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <div className="size-[72px] animate-pulse rounded-2xl bg-white/80" />
          <div className="flex-1 space-y-2 pt-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/80" />
            <div className="h-3 w-full animate-pulse rounded bg-white/70" />
          </div>
        </div>
      ))}
    </div>
  );
}
