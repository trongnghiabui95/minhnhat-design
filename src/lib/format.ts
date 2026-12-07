const numberFormat = new Intl.NumberFormat("vi-VN");

/** 30000 → "30.000" */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** 85 → "85 m²" */
export function formatArea(value: number | null): string | null {
  return value === null ? null : `${formatNumber(value)} m²`;
}
