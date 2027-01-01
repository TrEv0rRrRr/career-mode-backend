import { Injectable } from '@nestjs/common';
import { CompetitionType, Prisma } from '@prisma/client';
import { matchInclude } from '../matches/matches.repository.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateClubDto } from './dto/create-club.dto.ts';
import { FireManagerDto } from './dto/managers/fire-manager.dto.ts';
import { HireManagerDto } from './dto/managers/hire-manager.dto.ts';
import { RenewManagerContractDto } from './dto/managers/renew-manager-contract.dto.ts';
import { ChangePlayerJerseyNumberDto } from './dto/players/change-player-jersey-number.dto.ts';
import { ReleasePlayerDto } from './dto/players/release-player.dto.ts';
import { SignPlayerDto } from './dto/players/sign-player.dto.ts';
import { UpdateClubDto } from './dto/update-club.dto.ts';
import { ClubsRepositoryContract } from './interfaces/clubs.repository.contract.ts';

const clubInclude = {
  stadium: true,
} as const;

export type ClubWithRelations = Prisma.ClubGetPayload<{
  include: typeof clubInclude;
}>;

@Injectable()
export class ClubsRepository implements ClubsRepositoryContract {
  constructor(private prisma: PrismaService) {}

  // ! Club Queries

  findById(id: number) {
    return this.prisma.club.findUnique({
      where: { id },
      include: clubInclude,
    });
  }

  findByLeague(leagueId: number) {
    return this.prisma.club.findMany({
      where: { leagueId },
      include: clubInclude,
    });
  }

  findByCountryId(countryId: number) {
    return this.prisma.club.findMany({
      where: { countryId },
      include: clubInclude,
    });
  }

  findByName(name: string) {
    return this.prisma.club.findUnique({
      where: { name },
      include: clubInclude,
    });
  }

  findAll() {
    return this.prisma.club.findMany({
      include: clubInclude,
    });
  }

  findClubCurrentLeague(clubId: number, careerId: number) {
    return this.prisma.competition.findFirst({
      where: {
        type: CompetitionType.LEAGUE,
        competitionEditions: {
          some: {
            season: {
              careerId,
              completed: false,
            },
            competitionParticipants: {
              some: {
                clubId,
              },
            },
          },
        },
      },
    });
  }

  create(data: CreateClubDto) {
    return this.prisma.club.create({ data });
  }

  createMany(data: CreateClubDto[]) {
    return this.prisma.$transaction(async (tx) => {
      return tx.club.createMany({ data });
    });
  }

  update(id: number, data: UpdateClubDto) {
    return this.prisma.club.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.prisma.club.delete({ where: { id } });
  }

  // ! Player Club Queries

  findPlayers(clubId: number, careerId: number) {
    return this.prisma.playerClub.findMany({
      where: {
        clubId,
        careerId,
        endDate: null,
      },
      include: {
        player: true,
      },
    });
  }

  findPlayer(clubId: number, playerId: number) {
    return this.prisma.playerClub.findFirst({
      where: {
        clubId,
        playerId,
      },
      include: {
        player: true,
      },
    });
  }

  signPlayer(
    clubId: number,
    playerId: number,
    careerId: number,
    data: SignPlayerDto,
  ) {
    return this.prisma.playerClub.create({
      data: {
        ...data,
        clubId,
        playerId,
        careerId,
      },
    });
  }

  changePlayerJerseyNumber(
    playerClubId: number,
    careerId: number,
    data: ChangePlayerJerseyNumberDto,
  ) {
    return this.prisma.playerClub.updateMany({
      where: {
        id: playerClubId,
        careerId,
      },
      data,
    });
  }

  releasePlayer(
    playerClubId: number,
    careerId: number,
    data: ReleasePlayerDto,
  ) {
    return this.prisma.playerClub.updateMany({
      where: {
        id: playerClubId,
        careerId,
      },
      data,
    });
  }

  // ! Player Season Stats Queries

  findClubPlayerStats(clubId: number) {
    return this.prisma.playerSeasonStats.findMany({
      where: { clubId },
      include: {
        player: true,
      },
    });
  }

  findClubPlayerStatsBySeason(clubId: number, seasonId: number) {
    return this.prisma.playerSeasonStats.findMany({
      where: { clubId, seasonId },
      include: {
        player: true,
      },
    });
  }

  // ! Club Season Queries

  findClubStats(clubId: number) {
    return this.prisma.clubSeasonStats.findMany({
      where: { clubId },
      include: {
        season: true,
      },
    });
  }

  findClubStatsBySeason(clubId: number, seasonId: number) {
    return this.prisma.clubSeasonStats.findUnique({
      where: { clubId_seasonId: { clubId, seasonId } },
      include: {
        season: true,
      },
    });
  }

  // ! Club Matches Queries

  findClubMatches(clubId: number) {
    return this.prisma.match.findMany({
      where: {
        OR: [{ homeClubId: clubId }, { awayClubId: clubId }],
      },
      include: matchInclude,
    });
  }

  // ! Manager Club Queries
  findCurrentManager(clubId: number, careerId: number) {
    return this.prisma.careerManagerClub.findFirst({
      where: {
        clubId,
        careerId,
        isActive: true,
      },
      include: {
        manager: true,
        careerManager: true,
      },
    });
  }

  findClubManagerHistory(clubId: number, careerId: number) {
    return this.prisma.careerManagerClub.findMany({
      where: {
        clubId,
        careerId,
      },
      include: {
        manager: true,
        careerManager: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  hireManager(
    clubId: number,
    careerManagerId: number,
    careerId: number,
    data: HireManagerDto,
  ) {
    return this.prisma.careerManagerClub.create({
      data: {
        ...data,
        clubId,
        careerManagerId,
        careerId,
        isActive: true,
      },
    });
  }

  fireManager(
    careerManagerClubId: number,
    careerId: number,
    data: FireManagerDto,
  ) {
    return this.prisma.careerManagerClub.updateMany({
      where: {
        id: careerManagerClubId,
        careerId,
      },
      data: {
        ...data,
        isActive: false,
      },
    });
  }

  renewManagerContract(
    careerManagerClubId: number,
    careerId: number,
    data: RenewManagerContractDto,
  ) {
    return this.prisma.careerManagerClub.updateMany({
      where: {
        id: careerManagerClubId,
        careerId,
      },
      data,
    });
  }

  fireAndHireManager(
    careerManagerClubId: number,
    clubId: number,
    careerManagerId: number,
    careerId: number,
    data: HireManagerDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const result = await tx.careerManagerClub.updateMany({
        where: {
          id: careerManagerClubId,
          careerId,
          isActive: true,
        },
        data: {
          endDate: data.startDate,
          isActive: false,
        },
      });

      if (result.count !== 1) throw new Error('Manager assignment not found');

      return tx.careerManagerClub.create({
        data: {
          ...data,
          clubId,
          careerManagerId,
          careerId,
        },
      });
    });
  }
}
