export const LANDING_TOTALS_EXPERIMENT = 'skill-builder-landing-aggregate-v1';
export const LANDING_TOTALS_DAYS = 90;

export interface LandingEvent {
  variant: 'a' | 'b';
  event: 'visit' | 'cta';
}

const isVariant = (value: unknown): value is LandingEvent['variant'] => value === 'a' || value === 'b';

export function isLandingEvent(value: unknown): value is LandingEvent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const data = value as Record<string, unknown>;
  return Object.keys(data).length === 2 && isVariant(data.variant) && (data.event === 'visit' || data.event === 'cta');
}

export function sumLandingTotals(rows: Record<string, unknown>[]) {
  const variants = { a: { pageViews: 0, ctaClicks: 0 }, b: { pageViews: 0, ctaClicks: 0 } };
  for (const row of rows) {
    if (row.experiment !== LANDING_TOTALS_EXPERIMENT || !isVariant(row.variant)) continue;
    for (const measure of ['pageViews', 'ctaClicks'] as const) {
      const count = row[measure];
      if (typeof count === 'number' && Number.isSafeInteger(count) && count >= 0) variants[row.variant][measure] += count;
    }
  }
  return variants;
}

export interface LandingTotalsReport {
  enabled: boolean;
  days: number;
  variants: ReturnType<typeof sumLandingTotals>;
  truncated: boolean;
}
