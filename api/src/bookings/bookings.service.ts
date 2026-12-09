
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a booking while preventing time conflicts
  async create(userId: number, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (startTime >= endTime) {
      throw new BadRequestException(
        'The booking end time must be after the start time.',
      );
    }

    // Confirm that the requested space exists
    const space = await this.prisma.space.findUnique({
      where: {
        id: dto.spaceId,
      },
    });

    if (!space) {
      throw new NotFoundException('Study space not found.');
    }

    // Check whether another active booking overlaps this time
    const conflictingBooking =
      await this.prisma.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          status: {
            not: 'CANCELLED',
          },
          startTime: {
            lt: endTime,
          },
          endTime: {
            gt: startTime,
          },
        },
      });

    if (conflictingBooking) {
      throw new ConflictException(
        'This study space is already booked during the selected time.',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        startTime,
        endTime,
      },
      include: {
        space: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Allow librarians to view all bookings
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }
}
