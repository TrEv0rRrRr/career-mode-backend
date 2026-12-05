import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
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

  private readonly logger = new Logger(ImagesService.name);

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
    const entityImage = await this.findEntityImage(entityId, entityType);

    if (!entityImage) throw new ImageNotFoundException();

    const { buffer, contentType } = await this.downloadImage(data.url);

    const storageKey = `${entityType.toLowerCase()}/${entityId}/${randomUUID()}`;

    const uploadedImage = await this.storageService.uploadBuffer(
      buffer,
      contentType,
      storageKey,
    );

    let updatedImage: NonNullable<typeof entityImage>;

    try {
      updatedImage = await this.repo.updateEntityImage(
        entityId,
        entityType,
        uploadedImage.url,
        uploadedImage.storageKey,
      );
    } catch (error) {
      await this.storageService.deleteFile(storageKey);
      throw error;
    }

    try {
      await this.storageService.deleteFile(entityImage.storageKey!);
    } catch (error) {
      this.logger.error(
        `Could not delete previous image: ${entityImage.storageKey}`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return updatedImage;
  }

  async deleteImage(entityId: number, entityType: ImageEntityType) {
    const entityImage = await this.findEntityImage(entityId, entityType);

    if (!entityImage) throw new ImageNotFoundException();

    await this.repo.deleteImage(entityId, entityType);

    await this.storageService.deleteFile(entityImage.storageKey!);

    return { message: 'Image deleted successfully' };
  }

  private async downloadImage(url: string) {
    let parsedUrl: URL;

    try {
      parsedUrl = new URL(url);
    } catch {
      throw new BadRequestException('Invalid image URL');
    }

    if (parsedUrl.protocol !== 'https:') {
      throw new BadRequestException('Only HTTPS URLs are allowed');
    }

    let response: Response;

    try {
      response = await fetch(parsedUrl, {
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new BadRequestException('Could not download the image');
    }

    if (!response.ok) {
      throw new BadRequestException('Could not download the image');
    }

    const contentType = response.headers.get('content-type');

    if (!contentType || !/^image\/(jpeg|png|webp)$/i.test(contentType)) {
      throw new BadRequestException('Unsupported image format');
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      throw new BadRequestException('Image must be between 1 byte and 5 MB');
    }

    return { buffer, contentType };
  }
}
