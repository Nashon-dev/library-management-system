
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { BorrowStatus } from '../generated/prisma/enums.js';
import { calculateFine } from './fine-calculator.js';

const FINE_RATE_PER_DAY = 10;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  // Create borrowing requests from a user's reading list
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: {
        id: {
          in: dto.bookIds,
        },
      },
      select: {
        id: true,
      },
    });

    if (books.length !== dto.bookIds.length) {
      throw new NotFoundException(
        'One or more selected books could not be found.',
      );
    }

    return this.prisma.$transaction(
      dto.bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
          },
          include: {
            book: true,
          },
        }),
      ),
    );
  }

  // Allow librarians to view all borrowing requests
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestedAt: 'desc',
      },
    });
  }

  // Allow librarians to update borrowing request status
  async update(
    id: number,
    dto: UpdateBorrowRequestDto,
  ) {
    const borrowRequest =
      await this.prisma.borrowRequest.findUnique({
        where: { id },
      });

    if (!borrowRequest) {
      throw new NotFoundException(
        'Borrowing request not found.',
      );
    }

    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    if (dto.dueDate) {
      data.dueDate = new Date(dto.dueDate);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const dueDate = data.dueDate ?? borrowRequest.dueDate;

      if (!dueDate) {
        throw new BadRequestException(
          'A due date must be set before returning a book.',
        );
      }

      const returnDate = new Date();

      data.returnDate = returnDate;
      data.fineAmount = calculateFine(
        dueDate,
        returnDate,
        FINE_RATE_PER_DAY,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
    });
  }
}
