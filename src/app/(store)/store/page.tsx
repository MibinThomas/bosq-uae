import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { formatAED } from "@/lib/pricing";

export default async function StoreHome() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
  });

  const newest = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: { where: { isActive: true }, take: 1 } },
  });

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border p-8">
        <h1 className="text-3xl font-semibold">Office furniture built for modern teams</h1>
        <p className="mt-2 text-muted-foreground max-w-2xl">
          Ergonomic chairs, executive desks, workstations, storage, and lounge pieces.
        </p>
        <div className="mt-6 flex gap-3">
          <Link className="rounded-xl bg-black text-white px-5 py-2.5 text-sm" href={`/c/${categories[0]?.slug ?? ""}`}>
            Shop now
          </Link>
          <Link className="rounded-xl border px-5 py-2.5 text-sm" href="/contact">
            Get a quote
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold">Shop by category</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="rounded-2xl border p-4 hover:bg-muted/40">
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-muted-foreground mt-1">Browse</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold">New arrivals</h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map((p) => {
            const img = p.images[0]?.url;
            const v = p.variants[0];
            return (
              <Link key={p.id} href={`/p/${p.slug}`} className="rounded-2xl border overflow-hidden hover:bg-muted/40">
                {img ? (
                  <div className="relative aspect-[4/3]">
                    <Image src={img} alt={p.title} fill className="object-cover" />
                  </div>
                ) : null}
                <div className="p-4">
                  <div className="font-medium line-clamp-1">{p.title}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {v ? `From ${formatAED(v.price)}` : "View"}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
