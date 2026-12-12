const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface PriceRangeInput {
  priceMin: number | null;
  priceMax: number | null;
  priceNote: string | null;
}

export function formatPriceRange({ priceMin, priceMax, priceNote }: PriceRangeInput) {
  if (priceMin !== null && priceMax !== null) {
    if (priceMin === priceMax) {
      return rupiahFormatter.format(priceMin);
    }

    return `${rupiahFormatter.format(priceMin)} – ${rupiahFormatter.format(priceMax)}`;
  }

  if (priceMin !== null) {
    return `Mulai ${rupiahFormatter.format(priceMin)}`;
  }

  return priceNote ?? "Hubungi seniman";
}
