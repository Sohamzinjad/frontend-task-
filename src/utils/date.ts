export function formatDisplayDate(isoOrDate: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
    ? (() => {
        const [year, month, day] = isoOrDate.split('-').map(Number);
        return new Date(year, month - 1, day);
      })()
    : new Date(isoOrDate);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
