import Image from "next/image";
import { prisma } from "@/lib/db";
import { formatAED } from "@/lib/pricing";

export default async function ProductPage({ params }: any) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, include: { inventory: true, tierPrices: true }, orderBy: { price: "asc" } },
      category: true,
    },
  });

  if (!product) return <div>Product not found</div>;

  const hero = product.images[0]?.url;
  const first = product.variants[0];

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        {hero ? (
          <div className="relative aspect-square rounded-2xl overflow-hidden border">
            <Image src={hero} alt={product.title} fill className="object-cover" />
          </div>
        ) : null}

        <div className="grid grid-cols-4 gap-3">
          {product.images.slice(0, 4).map((img) => (
            <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden border">
              <Image src={img.url} alt={img.alt ?? product.title} fill className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">{product.category.name}</div>
        <h1 className="text-3xl font-semibold">{product.title}</h1>

        <div className="text-lg">
          {first ? (
            <span className="font-semibold">{formatAED(first.price)}</span>
          ) : (
            <span>Unavailable</span>
          )}
        </div>

        <p className="text-muted-foreground">
          {product.description ?? "No description yet."}
        </p>

        <div className="space-y-2">
          <div className="text-sm font-medium">Variants</div>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <div key={v.id} className="rounded-xl border px-3 py-2 text-sm">
                {v.color ?? v.title}
                <div className="text-muted-foreground text-xs">{formatAED(v.price)}</div>
                <div className="text-muted-foreground text-xs">
                  Stock: {v.inventory?.quantity ?? 0}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button className="rounded-xl bg-black text-white px-5 py-3 text-sm">
            Add to cart
          </button>
          <button className="rounded-xl border px-5 py-3 text-sm">
            Request a quote
          </button>
        </div>
      </div>
    </div>
  );
}
