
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

  it('should throw an error when the due date is invalid', () => {
    const dueDate = new Date('invalid-date');
    const returnDate = new Date('2026-12-13T10:00:00Z');

    expect(() => calculateFine(dueDate, returnDate, 10)).toThrow(
      RangeError,
    );
  });

  it('should throw an error when the return date is invalid', () => {
    const dueDate = new Date('2026-12-10T10:00:00Z');
    const returnDate = new Date('invalid-date');

    expect(() => calculateFine(dueDate, returnDate, 10)).toThrow(
      RangeError,
    );
  });

  it('should throw an error when the fine rate is negative', () => {
    const dueDate = new Date('2026-12-10T10:00:00Z');
    const returnDate = new Date('2026-12-13T10:00:00Z');

    expect(() => calculateFine(dueDate, returnDate, -10)).toThrow(
      RangeError,
    );
  });
});
