const downtimeDateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDowntimeDate(isoDate: string): string {
  return downtimeDateFormatter.format(new Date(isoDate));
}
