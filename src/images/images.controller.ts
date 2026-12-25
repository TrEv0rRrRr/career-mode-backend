/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Patch,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';

import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { ImageEntityType } from '@prisma/client';
import type { Multer } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { ImageQueryDto } from './dto/image-query.dto.ts';
import { UpdateImageDto } from './dto/update-image.dto.ts';
import { ImagesService } from './images.service.ts';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get('many')
  @ApiOperation({ summary: 'Get all the available images by entity type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Images retrieved successfully',
  })
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getImagesByEntityType(@Query() query: ImageQueryDto) {
    return this.imagesService.findImagesByEntity(query.entityType);
  }

  @Get('/players/:playerId')
  @ApiOperation({ summary: "Get a player's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Player not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getPlayerImage(@Param('playerId', ParseIntPipe) playerId: number) {
    return this.imagesService.findEntityImage(
      playerId,
      ImageEntityType.PLAYERS,
    );
  }

  @Get('/clubs/:clubId')
  @ApiOperation({ summary: "Get a club's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Club not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getClubImage(@Param('clubId', ParseIntPipe) clubId: number) {
    return this.imagesService.findEntityImage(clubId, ImageEntityType.CLUBS);
  }

  @Get('/national-teams/:nationalTeamId')
  @ApiOperation({ summary: "Get a nt's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'NT not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getNationalTeamImage(
    @Param('nationalTeamId', ParseIntPipe) nationalTeamId: number,
  ) {
    return this.imagesService.findEntityImage(
      nationalTeamId,
      ImageEntityType.NATIONAL_TEAMS,
    );
  }

  @Get('/competitions/:competitionId')
  @ApiOperation({ summary: "Get a competition's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Competition not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getCompetitionImage(
    @Param('competitionId', ParseIntPipe) competitionId: number,
  ) {
    return this.imagesService.findEntityImage(
      competitionId,
      ImageEntityType.COMPETITIONS,
    );
  }

  @Get('/managers/:managerId')
  @ApiOperation({ summary: "Get a manager's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Manager not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getManagerImage(@Param('managerId', ParseIntPipe) managerId: number) {
    return this.imagesService.findEntityImage(
      managerId,
      ImageEntityType.MANAGERS,
    );
  }

  @Get('/stadiums/:stadiumId')
  @ApiOperation({ summary: "Get a stadium's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Stadium not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getStadiumImage(@Param('stadiumId', ParseIntPipe) stadiumId: number) {
    return this.imagesService.findEntityImage(
      stadiumId,
      ImageEntityType.STADIUMS,
    );
  }

  @Get('/countries/:countryId')
  @ApiOperation({ summary: "Get a country's image" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the image',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Country not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Unsupported image entity type',
  })
  getCountryImage(@Param('countryId', ParseIntPipe) countryId: number) {
    return this.imagesService.findEntityImage(
      countryId,
      ImageEntityType.COUNTRIES,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put('/:entityId/create-or-update')
  @ApiOperation({
    summary: 'Upload an image or update an entity image if already exists one',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image uploaded',
  })
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  createOrUpdateImage(
    @Param('entityId', ParseIntPipe) entityId: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.createOrUpdateImage(
      entityId,
      query.entityType,
      file,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('/update/:entityId')
  @ApiOperation({ summary: 'Update the metadata of an image' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image uploaded',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Image not found',
  })
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  updateImage(
    @Param('entityId', ParseIntPipe) entityId: number,
    @Query() query: ImageQueryDto,
    @Body() data: UpdateImageDto,
  ) {
    return this.imagesService.updateEntityImage(
      entityId,
      query.entityType,
      data,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('/delete/:entityId')
  @ApiOperation({ summary: 'Delete an image' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image deleted',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Image not found',
  })
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  deleteImage(
    @Param('entityId', ParseIntPipe) entityId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.deleteImage(entityId, query.entityType);
  }
}
