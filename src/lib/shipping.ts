import { CountryCode, UAEEmirate } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function calcShipping(params: {
  country: CountryCode;
  emirate?: UAEEmirate | null;
  subtotal: number;
}) {
  const { country, emirate, subtotal } = params;

  // UAE: emirate-based
  const rate = await prisma.shippingRate.findFirst({
    where: {
      isActive: true,
      country,
      emirate: country === "AE" ? emirate ?? undefined : null,
    },
  });

  if (!rate) return 0;
  if (rate.freeOver !== null && rate.freeOver !== undefined && subtotal >= rate.freeOver) return 0;
  return rate.rate;
}
