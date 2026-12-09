
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Calculates the fine for a late book return.
 *
 * @param dueDate The book's expected return date.
 * @param returnDate The actual return date.
 * @param ratePerDay Fine charged for each overdue day.
 * @returns The total fine.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    !Number.isFinite(dueDate.getTime()) ||
    !Number.isFinite(returnDate.getTime())
  ) {
    throw new RangeError('Invalid due date or return date');
  }

  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('Rate per day must be a non-negative number');
  }

  const difference = returnDate.getTime() - dueDate.getTime();

  if (difference <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(
    difference / MILLISECONDS_PER_DAY,
  );

  return overdueDays * ratePerDay;
}
