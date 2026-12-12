/** Parse a YYYY-MM-DD string as a local calendar date. Returns null when invalid. */
export function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * True only when today is on or after the start date and on or before the end date.
 * Invalid or reversed dates are inactive so the banner does not show a broken offer.
 */
export function isOfferActive(offer, today = new Date()) {
  if (!offer || typeof offer !== "object") {
    return false;
  }

  const start = parseDateOnly(offer.startDate);
  const end = parseDateOnly(offer.endDate);

  if (!start || !end || start > end) {
    return false;
  }

  const current = startOfDay(today);
  return current >= start && current <= end;
}

export function formatOfferDate(value) {
  const date = parseDateOnly(value);
  if (!date) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
