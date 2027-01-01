import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Image, ImageEntityType, UserRole } from '@prisma/client';
import { randomUUID } from 'crypto';
import { fileTypeFromBuffer } from 'file-type';
import ipaddr from 'ipaddr.js';
import { LookupAddress } from 'node:dns';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { Agent, fetch as undiciFetch } from 'undici';
import { ClubsService } from '../clubs/clubs.service.ts';
import { CompetitionsService } from '../competitions/competitions.service.ts';
import { CountriesService } from '../countries/countries.service.ts';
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
    private countriesService: CountriesService,
  ) {}

  private readonly logger = new Logger(ImagesService.name);

  private readonly fileMaxSize = 5 * 1024 * 1024;

  private readonly signalLimit = 10_000;

  async findImagesByEntity(entityType: ImageEntityType) {
    return this.repo.findImagesByEntity(entityType);
  }

  async findEntityImage(entityId: number, entityType: ImageEntityType) {
    switch (entityType) {
      case ImageEntityType.PLAYERS:
        await this.playersService.findPlayerById(entityId);
        break;
      case ImageEntityType.CLUBS:
        await this.clubsService.findClubById(entityId);
        break;
      case ImageEntityType.NATIONAL_TEAMS:
        await this.nationalTeamsService.findNationalTeamById(entityId);
        break;
      case ImageEntityType.COMPETITIONS:
        await this.competitionsService.findCompetitionById(entityId);
        break;
      case ImageEntityType.MANAGERS:
        await this.managersService.findManagerById(entityId);
        break;
      case ImageEntityType.STADIUMS:
        await this.stadiumsService.findStadiumById(entityId);
        break;
      case ImageEntityType.COUNTRIES:
        await this.countriesService.findCountryById(entityId);
        break;
      default:
        throw new BadRequestException('Unsupported image entity type');
    }

    return this.repo.findEntityImage(entityId, entityType);
  }

  async createOrUpdateImage(
    entityId: number,
    entityType: ImageEntityType,
    file: Express.Multer.File,
    user?: Express.User,
  ) {
    this.validateUserRole(user);

    const entityImage = await this.findEntityImage(entityId, entityType);

    const storageKey = `${entityType.toLowerCase()}/${entityId}/${randomUUID()}`;

    const contentType = await this.validateImage(file.buffer);

    const uploadedImage = await this.storageService.uploadFile(
      file,
      contentType,
      storageKey,
    );

    let savedImage: Image;

    try {
      savedImage = await this.repo.upsertImage(
        entityId,
        entityType,
        uploadedImage.url,
        uploadedImage.storageKey,
      );
    } catch (error) {
      try {
        await this.storageService.deleteFile(storageKey);
      } catch (cleanupError) {
        this.logger.error(
          `Failed to clean up new image: ${storageKey}`,
          cleanupError instanceof Error
            ? cleanupError.stack
            : String(cleanupError),
        );
      }

      throw error;
    }

    if (entityImage) {
      try {
        await this.storageService.deleteFile(entityImage.storageKey);
      } catch (error) {
        this.logger.error(
          `Failed to delete previous image: ${entityImage.storageKey}`,
          error,
        );
      }
    }

    return savedImage;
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
      try {
        await this.storageService.deleteFile(storageKey);
      } catch (cleanupError) {
        this.logger.error(
          `Failed to clean up new image: ${storageKey}`,
          cleanupError instanceof Error
            ? cleanupError.stack
            : String(cleanupError),
        );
      }

      throw error;
    }

    try {
      await this.storageService.deleteFile(entityImage.storageKey);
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

    await this.storageService.deleteFile(entityImage.storageKey);

    await this.repo.deleteImage(entityId, entityType);

    return { message: 'Image deleted successfully' };
  }

  private validateUserRole(user?: Express.User) {
    if (user?.role !== UserRole.ADMIN)
      throw new ForbiddenException('You are not allowed to modify this image');
  }

  /**
   * Downloads an image from a valid HTTPS URL and validates its format and size.
   *
   * @author Trevor
   * @private
   * @async
   * @param {string} url - The HTTPS URL of the image to download.
   * @returns {Promise<{ buffer: Buffer, contentType: string }>} The downloaded image buffer and content type.
   * @throws {BadRequestException} When the URL is invalid, the download fails, or the image is unsupported or too large.
   */
  private async downloadImage(
    url: string,
  ): Promise<{ buffer: Buffer; contentType: string }> {
    const { url: validatedUrl, addresses } =
      await this.validateExternalUrl(url);

    const expectedHostname = validatedUrl.hostname
      .toLowerCase()
      .replace(/\.$/, '');

    const dispatcher = new Agent({
      connect: {
        lookup: (hostname, options, callback) => {
          if (hostname.toLowerCase().replace(/\.$/, '') !== expectedHostname) {
            const error = Object.assign(new Error('Unexpected hostname'), {
              code: 'ENOTFOUND',
            });

            return callback(error, '');
          }

          const candidates = addresses.filter(
            (address) => !options.family || address.family === options.family,
          );

          if (candidates.length === 0) {
            const error = Object.assign(
              new Error('No validated IP available'),
              { code: 'ENOTFOUND' },
            );

            return callback(error, '');
          }

          if (options.all) return callback(null, candidates);

          const selected = candidates[0];

          return callback(null, selected.address, selected.family);
        },
      },
    });

    try {
      const response = await undiciFetch(validatedUrl, {
        dispatcher,
        redirect: 'error',
        signal: AbortSignal.timeout(this.signalLimit),
      });

      if (!response.ok)
        throw new BadRequestException('Could not download the image');

      const contentType = response.headers.get('content-type');
      const mimeType = contentType?.split(';')[0].trim().toLowerCase();

      if (
        !mimeType ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)
      ) {
        await response.body?.cancel();

        throw new BadRequestException('Unsupported image format');
      }

      const reader = response.body?.getReader();

      if (!reader) throw new BadRequestException('Could not read image');

      const chunks: Buffer[] = [];
      let totalSize = 0;
      let completed = false;

      try {
        while (true) {
          const { done, value } =
            (await reader.read()) as ReadableStreamReadResult<Uint8Array>;

          if (done) {
            completed = true;
            break;
          }

          totalSize += value.length;

          if (totalSize > this.fileMaxSize)
            throw new BadRequestException(
              'Image exceeds the maximum allowed size',
            );

          chunks.push(Buffer.from(value));
        }
      } finally {
        if (!completed) await reader.cancel().catch(() => {});

        reader.releaseLock();
      }

      const buffer = Buffer.concat(chunks);

      if (buffer.length === 0)
        throw new BadRequestException('Image cannot be empty');

      const detectedMimeType = await this.validateImage(buffer);

      return { buffer, contentType: detectedMimeType };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;

      throw new BadRequestException('Could not download the image');
    } finally {
      await dispatcher.close();
    }
  }

  /**
   * Validates that an uploaded file is a supported image format.
   *
   *
   * @async
   * @param {Buffer} buffer - The uploaded file to validate.
   * @returns {Promise<string>} Resolves when the image format is valid.
   * @throws {BadRequestException} When the file format cannot be detected or is unsupported.
   */
  private async validateImage(buffer: Buffer): Promise<string> {
    // analyze the file's bytes
    const result = await fileTypeFromBuffer(buffer);

    // check whether the detected format is allowed and reject it if it doesn't meet the requirements
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!result || !allowedTypes.includes(result.mime))
      throw new BadRequestException('Invalid image format');

    return result.mime;
  }

  /**
   * Validates an external image URL and resolves its DNS addresses.
   *
   * Only HTTPS URLs without credentials or custom ports are allowed.
   * Local, internal, private, reserved, and non-unicast destinations are rejected.
   *
   * @private
   * @async
   * @param {string} value - External image URL to validate.
   * @returns {Promise<{ url: URL, addresses: LookupAddress[] }>}
   * The normalized URL and its resolved DNS addresses.
   * @throws {BadRequestException} If the URL is invalid or its destination is not allowed.
   * @throws {Error} If DNS resolution fails.
   */
  private async validateExternalUrl(
    value: string,
  ): Promise<{ url: URL; addresses: LookupAddress[] }> {
    let url: URL;

    try {
      url = new URL(value);
    } catch {
      throw new BadRequestException('Invalid image URL');
    }

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      (url.port && url.port !== '443')
    )
      throw new BadRequestException('Invalid image URL');

    const hostname = url.hostname
      .toLowerCase()
      .replace(/^\[|\]$/g, '')
      .replace(/\.$/, '');

    if (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    )
      throw new BadRequestException('URL destination is not allowed');

    let addresses: LookupAddress[];

    try {
      addresses = isIP(hostname)
        ? [{ address: hostname, family: isIP(hostname) }]
        : await lookup(hostname, {
            all: true,
            verbatim: true,
          });
    } catch {
      throw new BadRequestException('Unable to resolve image URL');
    }

    if (
      addresses.length === 0 ||
      addresses.some(({ address }) => !this.isPublicIp(address))
    )
      throw new BadRequestException('URL destination is not allowed');

    return { url, addresses };
  }

  /**
   * Checks whether an IP address is allowed as a public image URL destination.
   * IPv4 addresses must be unicast; IPv6 addresses must also fall within the
   * global unicast range.
   *
   * @private
   * @param {string} address - IP address to check.
   * @returns {boolean} Whether the address is an allowed public IP.
   */
  private isPublicIp(address: string): boolean {
    try {
      const parsedAddress = ipaddr.process(address);

      if (parsedAddress.range() !== 'unicast') return false;

      if (parsedAddress.kind() === 'ipv4') return true;

      return parsedAddress.match(ipaddr.parseCIDR('2000::/3'));
    } catch {
      return false;
    }
  }
}
