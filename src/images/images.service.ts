import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { ImageEntityType } from '@prisma/client';
import { randomUUID } from 'crypto';
import { ClubsService } from '../clubs/clubs.service.ts';
import { CompetitionsService } from '../competitions/competitions.service.ts';
import { ManagersService } from '../managers/managers.service.ts';
import { NationalTeamsService } from '../national-teams/national-teams.service.ts';
import { PlayersService } from '../players/players.service.ts';
import { StadiumsService } from '../stadiums/stadiums.service.ts';
import { UpdateImageDto } from './dto/update-image.dto.ts';
import { ImageNotFoundException } from './exceptions/image-not-found.exception.ts';
import { StorageService } from './external-services/storage.service.ts';
import { ImagesRepository } from './images.repository.ts';

@Injectable()
export class ImagesService {
  constructor(
    private repo: ImagesRepository,
    private storageService: StorageService,
    private playersService: PlayersService,
    private clubsService: ClubsService,
    private nationalTeamsService: NationalTeamsService,
    private competitionsService: CompetitionsService,
    private managersService: ManagersService,
    private stadiumsService: StadiumsService,
  ) {}

  async findEntityImage(entityId: number, entityType: ImageEntityType) {
    switch (entityType) {
      case ImageEntityType.PLAYER:
        await this.playersService.findPlayerById(entityId);
        break;
      case ImageEntityType.CLUB:
        await this.clubsService.findClubById(entityId);
        break;
      case ImageEntityType.NATIONAL_TEAM:
        await this.nationalTeamsService.findNationalTeamById(entityId);
        break;
      case ImageEntityType.COMPETITION:
        await this.competitionsService.findCompetitionById(entityId);
        break;
      case ImageEntityType.MANAGER:
        await this.managersService.findManagerById(entityId);
        break;
      case ImageEntityType.STADIUM:
        await this.stadiumsService.findStadiumById(entityId);
        break;
      default:
        throw new BadRequestException('Unsupported image entity type');
    }

    return this.repo.findEntityImage(entityId, entityType);
  }

  async uploadImage(
    entityId: number,
    entityType: ImageEntityType,
    file: Express.Multer.File,
  ) {
    const entityImage = await this.repo.findEntityImage(entityId, entityType);

    if (entityImage) {
      throw new ConflictException(
        'This entity already has an image, use the update endpoint instead',
      );
    }

    const storageKey = `${entityType.toLowerCase()}/${entityId}/${randomUUID()}`;

    const uploadedImage = await this.storageService.uploadFile(
      file,
      storageKey,
    );

    try {
      return await this.repo.uploadImage(
        entityId,
        entityType,
        uploadedImage.url,
        uploadedImage.storageKey,
      );
    } catch (error) {
      await this.storageService.deleteFile(storageKey);
      throw error;
    }
  }

  async updateEntityImage(
    entityId: number,
    entityType: ImageEntityType,
    data: UpdateImageDto,
  ) {
    const entityImage = await this.repo.findEntityImage(entityId, entityType);

    if (!entityImage) {
      throw new ImageNotFoundException();
    }

    return this.repo.updateEntityImage(entityId, entityType, data);
  }

  async deleteImage(entityId: number, entityType: ImageEntityType) {
    await this.findEntityImage(entityId, entityType);

    return this.repo.deleteImage(entityId, entityType);
  }
}
