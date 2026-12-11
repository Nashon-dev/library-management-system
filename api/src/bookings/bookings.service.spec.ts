
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const mockPrisma = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  const validDto = {
    spaceId: 1,
    startTime: '2026-12-15T09:00:00.000Z',
    endTime: '2026-12-15T10:00:00.000Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BookingsService(mockPrisma as any);
  });

  describe('create', () => {
    it('should create a booking when the space is available', async () => {
      mockPrisma.space.findUnique.mockResolvedValue({
        id: 1,
        name: 'Study Room A',
      });

      mockPrisma.booking.findFirst.mockResolvedValue(null);

      const createdBooking = {
        id: 1,
        userId: 5,
        spaceId: 1,
        startTime: new Date(validDto.startTime),
        endTime: new Date(validDto.endTime),
      };

      mockPrisma.booking.create.mockResolvedValue(createdBooking);

      const result = await service.create(5, validDto);

      expect(result).toEqual(createdBooking);
      expect(mockPrisma.space.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrisma.booking.create).toHaveBeenCalled();
    });

    it('should reject a booking when the end time is before the start time', async () => {
      const invalidDto = {
        ...validDto,
        endTime: '2026-12-15T08:00:00.000Z',
      };

      await expect(service.create(5, invalidDto)).rejects.toThrow(
        BadRequestException,
      );

      expect(mockPrisma.space.findUnique).not.toHaveBeenCalled();
    });

    it('should reject a booking when the start and end times are equal', async () => {
      const invalidDto = {
        ...validDto,
        endTime: validDto.startTime,
      };

      await expect(service.create(5, invalidDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should reject a booking when the study space does not exist', async () => {
      mockPrisma.space.findUnique.mockResolvedValue(null);

      await expect(service.create(5, validDto)).rejects.toThrow(
        NotFoundException,
      );

      expect(mockPrisma.booking.findFirst).not.toHaveBeenCalled();
      expect(mockPrisma.booking.create).not.toHaveBeenCalled();
    });

    it('should reject a booking when another booking overlaps', async () => {
      mockPrisma.space.findUnique.mockResolvedValue({
        id: 1,
        name: 'Study Room A',
      });

      mockPrisma.booking.findFirst.mockResolvedValue({
        id: 10,
        spaceId: 1,
        startTime: new Date('2026-12-15T09:30:00.000Z'),
        endTime: new Date('2026-12-15T10:30:00.000Z'),
      });

      await expect(service.create(5, validDto)).rejects.toThrow(
        ConflictException,
      );

      expect(mockPrisma.booking.create).not.toHaveBeenCalled();
    });

    it('should ignore cancelled bookings when checking for conflicts', async () => {
      mockPrisma.space.findUnique.mockResolvedValue({
        id: 1,
        name: 'Study Room A',
      });

      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.booking.create.mockResolvedValue({ id: 2 });

      await service.create(5, validDto);

      expect(mockPrisma.booking.findFirst).toHaveBeenCalledWith({
        where: {
          spaceId: 1,
          status: { not: 'CANCELLED' },
          startTime: { lt: new Date(validDto.endTime) },
          endTime: { gt: new Date(validDto.startTime) },
        },
      });

      expect(mockPrisma.booking.create).toHaveBeenCalled();
    });
  });
});
