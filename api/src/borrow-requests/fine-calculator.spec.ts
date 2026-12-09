
import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('should return zero when a book is returned on time', () => {
    const dueDate = new Date('2026-12-10T10:00:00Z');
    const returnDate = new Date('2026-12-10T10:00:00Z');

    const fine = calculateFine(dueDate, returnDate, 10);

    expect(fine).toBe(0);
  });

  it('should calculate the fine when a book is returned late', () => {
    const dueDate = new Date('2026-12-10T10:00:00Z');
    const returnDate = new Date('2026-12-13T10:00:00Z');

    const fine = calculateFine(dueDate, returnDate, 10);

    expect(fine).toBe(30);
  });
});
