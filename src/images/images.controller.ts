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
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';

import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { ImageEntityType } from '@prisma/client';
import type { Multer } from 'multer';
import { ImageQueryDto } from './dto/image-query.dto.ts';
import { UpdateImageDto } from './dto/update-image.dto.ts';
import { ImagesService } from './images.service.ts';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getPlayerImage(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(playerId, query.entityType);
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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getClubImage(
    @Param('clubId', ParseIntPipe) clubId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(clubId, query.entityType);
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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getNationalTeamImage(
    @Param('nationalTeamId', ParseIntPipe) nationalTeamId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(nationalTeamId, query.entityType);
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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getCompetitionImage(
    @Param('competitionId', ParseIntPipe) competitionId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(competitionId, query.entityType);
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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getManagerImage(
    @Param('managerId', ParseIntPipe) managerId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(managerId, query.entityType);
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
  @ApiQuery({
    name: 'entityType',
    required: true,
    enum: ImageEntityType,
    description: 'Select the entity type',
  })
  getStadiumImage(
    @Param('stadiumId', ParseIntPipe) stadiumId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(stadiumId, query.entityType);
  }

  @Put('/:entityId/upload')
  @ApiOperation({ summary: 'Upload an image' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image uploaded',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'This entity already has an image, use the update endpoint instead',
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
  uploadImage(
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
    return this.imagesService.uploadImage(entityId, query.entityType, file);
  }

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
