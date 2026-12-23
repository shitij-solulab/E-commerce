const dateTimeFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export function formatDateTime(isoString) {
  return dateTimeFormatter.format(new Date(isoString));
}
