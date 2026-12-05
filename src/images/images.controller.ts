import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Multer } from 'multer';
import { ImageQueryDto } from './dto/image-query.dto.ts';
import { UpdateImageDto } from './dto/update-image.dto.ts';
import { ImagesService } from './images.service.ts';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get('/players/:playerId')
  getPlayerImage(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(playerId, query.entityType);
  }

  @Get('/clubs/:clubId')
  getClubImage(
    @Param('clubId', ParseIntPipe) clubId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(clubId, query.entityType);
  }

  @Get('/national-teams/:nationalTeamId')
  getNationalTeamImage(
    @Param('nationalTeamId', ParseIntPipe) nationalTeamId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(nationalTeamId, query.entityType);
  }

  @Get('/competitions/:competitionId')
  getCompetitionImage(
    @Param('competitionId', ParseIntPipe) competitionId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(competitionId, query.entityType);
  }

  @Get('/managers/:managerId')
  getManagerImage(
    @Param('managerId', ParseIntPipe) managerId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(managerId, query.entityType);
  }

  @Get('/stadiums/:stadiumId')
  getStadiumImage(
    @Param('stadiumId', ParseIntPipe) stadiumId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.findEntityImage(stadiumId, query.entityType);
  }

  @Put('/:entityId/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query() query: ImageQueryDto,
  ) {
    console.log(file.originalname);
    console.log(file.mimetype);
    console.log(file.size);
  }

  @Patch('/update/:entityId')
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
  deleteImage(
    @Param('entityId', ParseIntPipe) entityId: number,
    @Query() query: ImageQueryDto,
  ) {
    return this.imagesService.deleteImage(entityId, query.entityType);
  }
}
