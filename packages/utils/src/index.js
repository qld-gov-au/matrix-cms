export function formatDate(date) {
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "long" }).format(date);
}
