import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../generated/prisma/enums.js';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Allow authenticated users to view available study spaces
  @Get('spaces')
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  // Allow authenticated users to view the weekly booking calendar
  @Get('calendar')
  findCalendar(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.bookingsService.findCalendar(
      startDate,
      endDate,
    );
  }

  // Authenticated users can create bookings
  @Post()
  create(
    @Req() request: { user: { userId: number } },
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(
      request.user.userId,
      dto,
    );
  }

  // Only librarians can view all bookings
  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.bookingsService.findAll();
  }
}