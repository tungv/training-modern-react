/**
 * Dates are formatted on the server in one fixed locale and time zone, so the
 * HTML never depends on the visitor's device and cannot mismatch on hydration.
 */
const time = new Intl.DateTimeFormat("en-AU", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});
const day = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const full = new Intl.DateTimeFormat("en-AU", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatListDate(iso: string, now: number) {
  const date = new Date(iso);
  return now - date.getTime() < 24 * 3_600_000
    ? time.format(date)
    : day.format(date);
}

export function formatFullDate(iso: string) {
  return `${full.format(new Date(iso))} UTC`;
}
