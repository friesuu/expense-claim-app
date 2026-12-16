// Formatting used across the screens, in one place.

const dateTime = new Intl.DateTimeFormat('en-MY', {
  dateStyle: 'medium',
  timeZone: 'Asia/Kuala_Lumpur',
});

const day = new Intl.DateTimeFormat('en-MY', {
  dateStyle: 'medium',
  timeZone: 'UTC', // a plain 'YYYY-MM-DD' day has no time zone; UTC stops it shifting
});

// "30.30" → "RM 30.30"
export function formatMoney(amount: string): string {
  return `RM ${amount}`;
}

// A moment, like createdAt, shown as Malaysia's date: "8 Dec 2026"
export function formatDateTime(isoDateTime: string): string {
  return dateTime.format(new Date(isoDateTime));
}

// A plain day, like an expense date "2026-12-05", shown as "5 Dec 2026"
export function formatDay(isoDay: string): string {
  return day.format(new Date(isoDay));
}

const dateAndTime = new Intl.DateTimeFormat('en-MY', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kuala_Lumpur',
});

// A moment with its time, like a history row: "15 Dec 2026, 3:05 pm"
export function formatDateAndTime(isoDateTime: string): string {
  return dateAndTime.format(new Date(isoDateTime));
}