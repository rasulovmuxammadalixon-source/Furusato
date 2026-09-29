/** YYYY-MM-DD for `days` days from now (UTC). */
export function isoDateFromNow(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().split("T")[0];
}
