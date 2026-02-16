import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { formatAED } from "@/lib/pricing";

export default async function CategoryPage({ params, searchParams }: any) {
  const { slug } = params;
  const sort = searchParams?.sort ?? "latest";

  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return <div>Category not found</div>;

  const orderBy =
    sort === "price_asc"
      ? { variants: { _min: { price: "asc" as const } } }
      : sort === "price_desc"
      ? { variants: { _min: { price: "desc" as const } } }
      : { createdAt: "desc" as const };

  const products = await prisma.product.findMany({
    where: { isActive: true, categoryId: category.id },
    orderBy,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, orderBy: { price: "asc" }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{category.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{products.length} products</p>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Sort</span>
          <Link className="underline" href={`/c/${slug}?sort=latest`}>Latest</Link>
          <Link className="underline" href={`/c/${slug}?sort=price_asc`}>Price ↑</Link>
          <Link className="underline" href={`/c/${slug}?sort=price_desc`}>Price ↓</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => {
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
    </div>
  );
}
