/**
 * Actualiza la base de datos con la carta impresa "Menu-Dona-Celia-Carta-Doble-Cara-v4".
 *
 *   npx tsx scripts/update-menu-v4.ts          → solo muestra lo que haría
 *   npx tsx scripts/update-menu-v4.ts --apply  → respalda y aplica los cambios
 *
 * - Los productos que ya existen se actualizan por id: conservan su foto,
 *   destacado y agotado. Sus porciones conservan el id cuando el nombre coincide.
 * - Los productos nuevos se buscan por nombre dentro de su categoría antes de
 *   crearse, así que correrlo dos veces no duplica nada.
 * - No borra productos ni categorías.
 */
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { prisma } from "../lib/prisma";

const APPLY = process.argv.includes("--apply");

type Kind = "comida" | "bebidas";
type Portion = { name: string; price: number };
type Item = {
  /** Id de un producto que ya existe; sin id se crea (si no existe por nombre). */
  id?: string;
  name: string;
  price?: number;
  portions?: Portion[];
  description?: string;
};
type Section = {
  /** Id de una categoría existente; sin id se busca por título o se crea. */
  id?: string;
  title: string;
  kind: Kind;
  icon: string;
  items: Item[];
};

const orden = (o: number, media: number): Portion[] => [
  { name: "Orden", price: o },
  { name: "1/2 orden", price: media },
];
const ordenPieza = (o: number, pieza: number): Portion[] => [
  { name: "Orden", price: o },
  { name: "Pieza", price: pieza },
];
const CHILAQUILES = "Rojos, verdes o enmolados.";

const MENU: Section[] = [
  // ───────── Comida ─────────
  {
    id: "cmum773910000vcg4v4gq60dt",
    title: "Lo tradicional",
    kind: "comida",
    icon: "cooking-pot",
    items: [
      { id: "cmurw8ogg000304jktahu8gyv", name: "Lengua", portions: orden(250, 200) },
      { id: "cmurw5dmq000104l8dcujnpa1", name: "Barbacoa de chivo", portions: orden(200, 180) },
      { id: "cmurw5zco000204l8ivwmx8ni", name: "Cabeza de chivo", price: 300 },
      {
        id: "cmurwf9h3000804ifvev1wok7",
        name: "Mixto barbacoa",
        price: 250,
        description: "Barbacoa, moronga y frito.",
      },
      { id: "cmurw749q000304l8vw6axyna", name: "Caldo de chivo", portions: orden(200, 180) },
      { id: "cmum78m6100004gg4ubcy6fvc", name: "Pancita con grano", portions: orden(150, 130) },
      { name: "Pancita sin grano", portions: orden(150, 130) },
      { name: "Solo pata", price: 150, description: "Con o sin grano." },
      { id: "cmum7dxg200034gg4jrbs1qa4", name: "Aporreadillo Rojo", portions: orden(150, 130) },
      { id: "cmum7ehfa00064gg4vblyiwup", name: "Aporreadillo Verde", portions: orden(150, 130) },
      { id: "cmurw7yvi000004jkfrhrztrl", name: "Puerco", portions: orden(150, 130) },
      { id: "cmurwb2wu000604jko8m8cmm5", name: "Frito o chanfaina", portions: orden(150, 130) },
      { id: "cmurwbpsp000204if8of9cjqd", name: "Moronga", portions: orden(150, 130) },
      { id: "cmurwcol0000504if0p43kduj", name: "Mole rojo", price: 150 },
      { id: "cmurwdamg000604if1rp73aq1", name: "Caldo de pollo", price: 150 },
      {
        id: "cmurweivo000704ifezk381x1",
        name: "Plato costeño",
        description: "Con arroz, frijoles y chile toreado.",
        portions: [
          { name: "Cecina", price: 180 },
          { name: "Arrachera", price: 200 },
        ],
      },
      { name: "Arroz con frijoles", portions: orden(100, 75) },
      { name: "Pata (extra)", price: 60 },
      {
        name: "Consomé",
        portions: [
          { name: "Taza", price: 30 },
          { name: "Plato", price: 60 },
        ],
      },
      { name: "Nejos", price: 30, description: "Tamales, orden de 3." },
    ],
  },
  {
    id: "cmurwp05b000d04ifxn5efyvs",
    title: "Antojitos",
    kind: "comida",
    icon: "bowl-food",
    items: [
      { id: "cmurwquf5000e04ify08plrif", name: "Sopes sencillos", portions: ordenPieza(75, 30), description: "Orden de 3 piezas." },
      { id: "cmurwrldh000a04jk3ruy8hx1", name: "Sopes con pollo", portions: ordenPieza(100, 35), description: "Orden de 3 piezas." },
      { id: "cmurwsoqz000h04if5fd9bdq8", name: "Sopes Enmolados", portions: ordenPieza(120, 45), description: "Orden de 3 piezas." },
      { id: "cmurwttjj000k04if9s7nyeym", name: "Sopes Aporreados", portions: ordenPieza(150, 55), description: "Rojo o verde. Orden de 3 piezas." },
      { name: "Quesadillas sencillas", portions: ordenPieza(100, 35), description: "Orden de 3 piezas." },
      { name: "Quesadillas con pollo", portions: ordenPieza(120, 45), description: "Orden de 3 piezas." },
      { id: "cmurwwq3e000d04jkik65wf1i", name: "Enmoladas sencillas", portions: ordenPieza(100, 35), description: "Orden de 4 piezas." },
      { id: "cmurwx56z000g04jkjmi6qpuo", name: "Enmoladas con pollo", portions: ordenPieza(130, 50), description: "Orden de 4 piezas." },
      {
        id: "cmurwy1jk000n04ifqpygg1hs",
        name: "Enmoladas con vegetales",
        portions: ordenPieza(130, 50),
        description: "Brócoli, calabacita y espinaca. Orden de 4 piezas.",
      },
      // Pasa de "Tacos" a "Antojitos", como en la carta (Del Comal).
      { id: "cmv1uhjyg000004l868kypz2q", name: "Quesabirria", price: 75, description: "1 pieza." },
    ],
  },
  {
    id: "cmurwi585000904ifqufpmmxs",
    title: "Tacos",
    kind: "comida",
    icon: "grains",
    items: [
      { id: "cmurwi8h3000a04if1utdokot", name: "Aporreadillo", price: 70 },
      { id: "cmurwja5m000b04if5obhzd0l", name: "Barbacoa", price: 70 },
      { id: "cmurwkb24000904jklnc4w8gi", name: "Chanfaina", price: 70 },
      { id: "cmurwkn2l000c04ifnxs0ir60", name: "Lengua", price: 100 },
    ],
  },
  {
    id: "cmv1ulx47000004jtj96cua7z",
    title: "Huevos",
    kind: "comida",
    icon: "egg",
    items: [
      { name: "Huevos revueltos", price: 85 },
      { name: "Huevos naturales", price: 85 },
      { id: "cmv1umzbj000104jtnsx4yz9u", name: "Huevos con jamón", price: 110 },
      { id: "cmv1unnl1000204jthm7yze54", name: "Huevos con salchicha", price: 110 },
      { id: "cmv1uo4sl000104l87lu8baai", name: "Huevos con chorizo", price: 120 },
      { id: "cmv1uogq2000304jtd3ei59sz", name: "Huevos con tocino", price: 140 },
      { id: "cmv1uoua1000204l8e5i4ixdq", name: "Huevos a la mexicana", price: 110 },
      { id: "cmv1up9iy000304l83kmvxues", name: "Huevos estrellados", price: 85 },
      { id: "cmv1upm61000404jtcq3sinqs", name: "Huevos rancheros", price: 120 },
      { id: "cmv1upxdd000404l882ivaux1", name: "Huevos divorciados", price: 120 },
      {
        id: "cmv1ur6lo000504jtum5ymskl",
        name: "Omelette",
        price: 150,
        description: "De jamón, salchicha o champiñón.",
      },
      {
        id: "cmv1urw8h000504l8yxe6lvh5",
        name: "Omelette vegetariano",
        price: 160,
        description: "Vegetales y queso panela.",
      },
    ],
  },
  {
    id: "cmv1w25ep000004l8mcg2vf5d",
    title: "Chilaquiles",
    kind: "comida",
    icon: "sparkle",
    items: [
      { id: "cmv1w89id000004lcflsdxz3l", name: "Chilaquiles sencillos", price: 100, description: CHILAQUILES },
      { id: "cmv1w8owg000104l84jlzpfj5", name: "Chilaquiles con pollo", price: 140, description: CHILAQUILES },
      { id: "cmv1wkwz0000104lclhdicqv2", name: "Chilaquiles con huevo", price: 130, description: CHILAQUILES },
      { id: "cmv1wlm8v000204l8suqybivz", name: "Chilaquiles mixtos (pollo y huevo)", price: 150, description: CHILAQUILES },
      {
        id: "cmv1wraqp000304l83snghutx",
        name: "Chilaquiles con cecina o arrachera",
        description: CHILAQUILES,
        portions: [
          { name: "Con cecina", price: 180 },
          { name: "Con arrachera", price: 200 },
        ],
      },
    ],
  },
  {
    title: "Algo más",
    kind: "comida",
    icon: "cake",
    items: [
      { name: "Hotcakes", price: 90, description: "2 piezas." },
      { name: "Arroz de leche", price: 30 },
    ],
  },
  {
    title: "Lo que bien se aprende",
    kind: "comida",
    icon: "bread",
    items: [
      { name: "Gorditas de harina", price: 25 },
      { name: "Tamales de elote", price: 50, description: "Por pieza." },
      { name: "Bolillo natural", price: 15, description: "Por pieza." },
      { name: "Bolillo con mantequilla", price: 30, description: "Por pieza." },
    ],
  },
  {
    title: "Extras",
    kind: "comida",
    icon: "avocado",
    items: [
      { name: "Queso", price: 30, description: "Orden." },
      { name: "Frijoles", price: 30, description: "Orden." },
      { name: "Arroz", price: 30, description: "Orden." },
      { name: "Aguacate", price: 40, description: "Orden." },
      { name: "Tocino", price: 60 },
      { name: "Frijoles para llevar", price: 40, description: "½ litro." },
      { name: "Huevo adicional", price: 25, description: "Por pieza." },
    ],
  },

  // ───────── Bebidas ─────────
  {
    id: "cmum9hxma00094gg4rxj60bke",
    title: "Algo calientito",
    kind: "bebidas",
    icon: "coffee",
    items: [
      { id: "cmum9isps000a4gg43bnhqckg", name: "Café de olla", price: 40, description: "Con un refill." },
      { id: "cmurvws2e000004l8r4lfbjrb", name: "Té", price: 40 },
      { id: "cmurvx3hr000004l31h4uvhri", name: "Chocolate", price: 45 },
      { name: "Leche", price: 30, description: "8 oz." },
    ],
  },
  {
    // Hoy se llama "." en la base: se renombra.
    id: "cmv1x99tg000004ju3djfzxdo",
    title: "Bebidas frías",
    kind: "bebidas",
    icon: "pint-glass",
    items: [
      {
        id: "cmv1xebo6000004l8yn3qiq9x",
        name: "Jugo de naranja",
        portions: [
          { name: "Chico (8 oz)", price: 50 },
          { name: "Grande (16 oz)", price: 80 },
          { name: "Litro (32 oz)", price: 140 },
        ],
      },
      {
        name: "Agua fresca",
        portions: [
          { name: "Vaso (16 oz)", price: 40 },
          { name: "Jarra chica (1 lt)", price: 60 },
          { name: "Jarra grande (2 lt)", price: 110 },
        ],
      },
      { name: "Licuados y cocteles", price: 65 },
      { name: "Refresco de vidrio", price: 40 },
      { name: "Refresco de 600 ml", price: 45 },
      { name: "Cerveza", price: 50 },
      { name: "Michelada sal y limón", price: 60 },
      { name: "Botella de agua", price: 25 },
    ],
  },
];

/** Nombres de porciones viejos que pasan a llamarse distinto (para conservar su id). */
const PORTION_ALIASES: Record<string, string> = {
  "Chico (8oz)": "Chico (8 oz)",
  "Grande (16oz)": "Grande (16 oz)",
  Litro: "Litro (32 oz)",
};

const money = (n: number) => `$${n}`;
const fmtPortions = (list: Portion[]) =>
  list.map((p) => `${p.name} ${money(p.price)}`).join(", ");

async function backup() {
  const data = await prisma.category.findMany({
    include: { products: { include: { portions: true } } },
  });
  mkdirSync("backups", { recursive: true });
  const file = `backups/menu-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(data, null, 2));
  return file;
}

async function main() {
  const categories = await prisma.category.findMany();
  let nextSort = Math.max(-1, ...categories.map((c) => c.sortOrder)) + 1;
  const changes: string[] = [];

  if (APPLY) console.log(`Respaldo: ${await backup()}`);

  for (const section of MENU) {
    let category =
      (section.id && categories.find((c) => c.id === section.id)) ||
      categories.find((c) => c.title === section.title && c.kind === section.kind);

    if (!category) {
      changes.push(`+ Categoría nueva: ${section.title} (${section.kind})`);
      if (APPLY) {
        category = await prisma.category.create({
          data: {
            title: section.title,
            kind: section.kind,
            icon: section.icon,
            sortOrder: nextSort++,
          },
        });
      }
    } else if (category.title !== section.title) {
      changes.push(`~ Categoría "${category.title}" → "${section.title}"`);
      if (APPLY) {
        category = await prisma.category.update({
          where: { id: category.id },
          data: { title: section.title },
        });
      }
    }

    for (const item of section.items) {
      const portions = item.portions ?? [];
      const price = portions.length
        ? Math.min(...portions.map((p) => p.price))
        : item.price!;

      const current = item.id
        ? await prisma.product.findUnique({
            where: { id: item.id },
            include: { portions: { orderBy: { sortOrder: "asc" } } },
          })
        : category
          ? await prisma.product.findFirst({
              where: { categoryId: category.id, name: item.name },
              include: { portions: { orderBy: { sortOrder: "asc" } } },
            })
          : null;

      if (item.id && !current) {
        changes.push(`! No existe el producto ${item.id} (${item.name}), se omite`);
        continue;
      }

      if (!current) {
        changes.push(
          `+ ${section.title} / ${item.name}: ${portions.length ? fmtPortions(portions) : money(price)}${
            item.description ? ` · "${item.description}"` : ""
          }`,
        );
        if (APPLY && category) {
          await prisma.product.create({
            data: {
              name: item.name,
              description: item.description ?? "",
              price,
              productType: section.kind,
              categoryId: category.id,
              portions: {
                create: portions.map((p, index) => ({ ...p, sortOrder: index })),
              },
            },
          });
        }
        continue;
      }

      // Diferencias contra lo que hay hoy.
      const diff: string[] = [];
      if (current.name !== item.name) diff.push(`nombre "${current.name}" → "${item.name}"`);
      if (category && current.categoryId !== category.id) diff.push(`pasa a ${section.title}`);
      const description = item.description ?? current.description;
      if (current.description !== description)
        diff.push(`descripción "${current.description}" → "${description}"`);
      const oldPortions = current.portions.map((p) => ({ name: p.name, price: p.price }));
      const portionsChanged =
        JSON.stringify(oldPortions) !== JSON.stringify(portions);
      if (portionsChanged)
        diff.push(
          `porciones [${fmtPortions(oldPortions) || "ninguna"}] → [${fmtPortions(portions) || "ninguna"}]`,
        );
      if (current.price !== price) diff.push(`precio ${money(current.price)} → ${money(price)}`);
      if (diff.length === 0) continue;

      changes.push(`~ ${section.title} / ${current.name}: ${diff.join("; ")}`);
      if (!APPLY || !category) continue;

      await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: current.id },
          data: {
            name: item.name,
            description,
            price,
            productType: section.kind,
            categoryId: category.id,
          },
        });
        if (!portionsChanged) return;
        const byName = new Map(
          current.portions.map((p) => [PORTION_ALIASES[p.name] ?? p.name, p.id]),
        );
        const kept = portions
          .map((p) => byName.get(p.name))
          .filter((id): id is string => Boolean(id));
        await tx.productPortion.deleteMany({
          where: { productId: current.id, id: { notIn: kept } },
        });
        for (const [index, p] of portions.entries()) {
          const id = byName.get(p.name);
          const data = { name: p.name, price: p.price, sortOrder: index };
          if (id) await tx.productPortion.update({ where: { id }, data });
          else await tx.productPortion.create({ data: { ...data, productId: current.id } });
        }
      });
    }
  }

  console.log(changes.join("\n") || "Sin cambios.");
  console.log(`\n${changes.length} cambios ${APPLY ? "aplicados" : "por aplicar (usa --apply)"}.`);
}

main().finally(() => prisma.$disconnect());
