import { CustomerTier, Variant, TierPrice } from "@prisma/client";

export function effectivePrice(
  variant: Variant & { tierPrices?: TierPrice[] },
  tier: CustomerTier
) {
  if (!variant.tierPrices?.length) return variant.price;
  const match = variant.tierPrices.find((t) => t.tier === tier);
  return match?.price ?? variant.price;
}

export function formatAED(fils: number) {
  const aed = fils / 100;
  return `AED ${aed.toFixed(2)}`;
}
