/** Lista el menú tal como está en la base de datos (solo lectura). */
import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        orderBy: { createdAt: "asc" },
        include: { portions: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });
  for (const c of cats) {
    console.log(`\n## [${c.sortOrder}] ${c.title} (${c.kind}, icon=${c.icon}) id=${c.id}`);
    for (const p of c.products) {
      const portions = p.portions.map((x) => `${x.name}:$${x.price}`).join(", ");
      console.log(
        `- ${p.name} | $${p.price} | desc="${p.description}" | img=${p.image ? "Y" : "-"} feat=${p.isFeatured} soldout=${p.isSoldOut} | ${portions} | id=${p.id}`,
      );
    }
  }
}

main().finally(() => prisma.$disconnect());
