const DATE_TIME_PART_LENGTH = 2;
const FIRST_MONTH_OFFSET = 1;

function padDateTimePart(value: number): string {
  return String(value).padStart(DATE_TIME_PART_LENGTH, "0");
}

export function convertLocalDateTimeToUtcIso(localDateTime: string): string {
  if (localDateTime === "") {
    return "";
  }
  const date = new Date(localDateTime);
  return Number.isNaN(date.getTime()) ? localDateTime : date.toISOString();
}

export function formatLocalDateTimeInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = padDateTimePart(date.getMonth() + FIRST_MONTH_OFFSET);
  const day = padDateTimePart(date.getDate());
  const hours = padDateTimePart(date.getHours());
  const minutes = padDateTimePart(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
