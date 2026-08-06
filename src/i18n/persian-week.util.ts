/**
 * Persian business week runs Saturday -> Friday (unlike the JS default
 * Sunday -> Saturday week). Centralizing this here so every project that
 * needs week-boundary logic (planning, reports, schedules) uses the same
 * definition instead of re-deriving it per feature.
 */

const SATURDAY = 6; // JS Date.getDay(): Sunday = 0 ... Saturday = 6

export function getPersianWeekStart(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day - SATURDAY + 7) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getPersianWeekEnd(date: Date = new Date()): Date {
  const start = getPersianWeekStart(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getPersianWeekRange(date: Date = new Date()): { start: Date; end: Date } {
  return { start: getPersianWeekStart(date), end: getPersianWeekEnd(date) };
}
