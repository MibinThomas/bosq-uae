import { PrismaClient, CountryCode, UAEEmirate, CustomerTier } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function aed(amount: number) {
  // amount in AED, returns fils
  return Math.round(amount * 100);
}

async function main() {
  // साफ start
  await prisma.tierPrice.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.shippingRate.deleteMany();

  // Shipping rates by emirate (edit values later)
  const emirates: { emirate: UAEEmirate; rate: number; freeOver?: number }[] = [
    { emirate: "DUBAI", rate: 49, freeOver: 2500 },
    { emirate: "ABU_DHABI", rate: 69, freeOver: 3000 },
    { emirate: "SHARJAH", rate: 59, freeOver: 2500 },
    { emirate: "AJMAN", rate: 69, freeOver: 3000 },
    { emirate: "UMM_AL_QUWAIN", rate: 79, freeOver: 3500 },
    { emirate: "RAS_AL_KHAIMAH", rate: 79, freeOver: 3500 },
    { emirate: "FUJAIRAH", rate: 89, freeOver: 4000 },
  ];

  await prisma.shippingRate.createMany({
    data: emirates.map((e) => ({
      country: CountryCode.AE,
      emirate: e.emirate,
      rate: aed(e.rate),
      freeOver: e.freeOver ? aed(e.freeOver) : null,
      isActive: true,
    })),
  });

  // Categories (top-level)
  const catNames = [
    "Ergonomic Chairs",
    "Executive Desks",
    "Workstations",
    "Storage & Pedestals",
    "Sofas & Lounge",
  ];

  const categories = await Promise.all(
    catNames.map((name, i) =>
      prisma.category.create({
        data: { name, slug: slugify(name), sortOrder: i },
      })
    )
  );

  // Basic products (50)
  const finishes = ["Black", "White", "Oak", "Walnut", "Grey"];
  const types = ["Chair", "Desk", "Workstation", "Pedestal", "Sofa"];

  let productCount = 0;

  for (const cat of categories) {
    for (let i = 1; i <= 10; i++) {
      productCount++;
      const title = `${cat.name} Model ${i}`;
      const slug = slugify(`${cat.name}-model-${i}`);

      const product = await prisma.product.create({
        data: {
          title,
          slug,
          description:
            "Premium office furniture built for comfort, durability, and modern workspaces. (Seed content, replace later.)",
          categoryId: cat.id,
          images: {
            create: [
              {
                url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
                alt: `${title} image`,
                sortOrder: 0,
              },
            ],
          },
        },
        include: { images: true },
      });

      // 2 variants per product (finish)
      const base = cat.name.includes("Chairs")
        ? 899
        : cat.name.includes("Executive Desks")
        ? 1499
        : cat.name.includes("Workstations")
        ? 2199
        : cat.name.includes("Storage")
        ? 499
        : 1799;

      for (let v = 0; v < 2; v++) {
        const finish = finishes[(i + v) % finishes.length];
        const priceAED = base + v * 150;
        const sku = `BOSQ-${productCount.toString().padStart(2, "0")}-${(v + 1)
          .toString()
          .padStart(2, "0")}`;

        const variant = await prisma.variant.create({
          data: {
            productId: product.id,
            sku,
            title: `${title} - ${finish}`,
            price: aed(priceAED),
            compareAt: aed(priceAED + 200),
            color: finish,
            material: cat.name.includes("Chairs") ? "Mesh" : "Laminate",
            size: cat.name.includes("Chairs") ? "Standard" : "160cm",
            type: types[Math.floor(Math.random() * types.length)],
            inventory: { create: { quantity: 10 + ((i + v) % 7) } },
          },
        });

        // Add a couple of tier prices for demo
        if (v === 0) {
          await prisma.tierPrice.createMany({
            data: [
              { variantId: variant.id, tier: CustomerTier.INTERIOR, price: aed(priceAED * 0.92) },
              { variantId: variant.id, tier: CustomerTier.DEALER, price: aed(priceAED * 0.88) },
              { variantId: variant.id, tier: CustomerTier.CORPORATE, price: aed(priceAED * 0.9) },
            ],
          });
        }
      }
    }
  }

  console.log("✅ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
