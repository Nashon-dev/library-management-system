import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

@Controller('genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  // Create a new genre
  @Post()
  create(@Body() body: CreateGenreDto) {
    return this.genresService.create(body.name);
  }

  // Retrieve all genres
  @Get()
  findAll() {
    return this.genresService.findAll();
  }

  // Retrieve one genre by ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.findOne(id);
  }

  // Update a genre
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateGenreDto,
  ) {
    return this.genresService.update(id, body.name);
  }

  // Delete a genre
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.genresService.remove(id);
  }
}