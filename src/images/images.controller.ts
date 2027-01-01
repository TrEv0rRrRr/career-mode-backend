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
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express, Request } from 'express';

import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { ImageEntityType, UserRole } from '@prisma/client';
import type { Multer } from 'multer';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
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

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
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
    @Req() req: Request,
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
      req.user,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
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
