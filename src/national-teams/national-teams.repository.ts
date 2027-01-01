import { Injectable } from '@nestjs/common';
import { Confederation, Prisma } from '@prisma/client';
import { FireManagerDto } from '../clubs/dto/managers/fire-manager.dto.ts';
import { HireManagerDto } from '../clubs/dto/managers/hire-manager.dto.ts';
import { RenewManagerContractDto } from '../clubs/dto/managers/renew-manager-contract.dto.ts';
import { matchInclude } from '../matches/matches.repository.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateNationalTeamDto } from './dto/create-national-team.dto.ts';
import { CallUpPlayerDto } from './dto/players/callup-player.dto.ts';
import { DismissPlayerDto } from './dto/players/dismiss-player.dto.ts';
import { UpdateNationalTeamDto } from './dto/update-national-team.dto.ts';
import { NationalTeamsRepositoryContract } from './interfaces/national-teams.repository.contract.ts';

export type NationalTeamWithRelations = Prisma.NationalTeamGetPayload<{
  include: {
    stadium: true;
  };
}>;

@Injectable()
export class NationalTeamsRepository implements NationalTeamsRepositoryContract {
  constructor(private prisma: PrismaService) {}

  // ! NT Queries
  findById(id: number) {
    return this.prisma.nationalTeam.findUnique({
      where: { id },
      include: {
        stadium: true,
      },
    });
  }

  findByConfederation(confederation: Confederation) {
    return this.prisma.nationalTeam.findMany({
      where: { confederation },
      include: {
        stadium: true,
      },
    });
  }

  findByName(name: string) {
    return this.prisma.nationalTeam.findUnique({
      where: { name },
      include: {
        stadium: true,
      },
    });
  }

  findAll() {
    return this.prisma.nationalTeam.findMany({
      include: {
        stadium: true,
      },
    });
  }

  create(data: CreateNationalTeamDto) {
    return this.prisma.nationalTeam.create({ data });
  }

  createMany(data: CreateNationalTeamDto[]) {
    return this.prisma.nationalTeam.createMany({ data });
  }

  update(id: number, data: UpdateNationalTeamDto) {
    return this.prisma.nationalTeam.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.prisma.nationalTeam.delete({ where: { id } });
  }

  // ! National Team Matches Queries

  findNationalTeamMatches(ntId: number, careerId: number) {
    return this.prisma.match.findMany({
      where: {
        OR: [{ homeNationalTeamId: ntId }, { awayNationalTeamId: ntId }],
        competitionEdition: {
          season: {
            careerId,
          },
        },
      },
      include: matchInclude,
    });
  }

  // ! Player National Team Queries

  findCalledUpPlayers(ntId: number, careerId: number) {
    return this.prisma.playerNationalTeam.findMany({
      where: {
        nationalTeamId: ntId,
        careerId,
        endDate: null,
      },
      include: {
        player: true,
      },
    });
  }

  callUpPlayer(
    playerId: number,
    nationalTeamId: number,
    careerId: number,
    data: CallUpPlayerDto,
  ) {
    return this.prisma.playerNationalTeam.create({
      data: {
        ...data,
        nationalTeamId,
        playerId,
        careerId,
      },
    });
  }

  dismissPlayer(careerId: number, playerNtId: number, data: DismissPlayerDto) {
    return this.prisma.playerNationalTeam.updateMany({
      where: {
        id: playerNtId,
        careerId,
      },
      data,
    });
  }

  // ! Manager National Team Queries

  findCurrentManager(nationalTeamId: number, careerId: number) {
    return this.prisma.careerManagerNationalTeam.findFirst({
      where: {
        nationalTeamId,
        careerId,
        isActive: true,
      },
      include: {
        manager: true,
        careerManager: true,
      },
    });
  }

  findNationalTeamManagerHistory(nationalTeamId: number, careerId: number) {
    return this.prisma.careerManagerNationalTeam.findMany({
      where: {
        nationalTeamId,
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
    careerId: number,
    nationalTeamId: number,
    careerManagerId: number,
    data: HireManagerDto,
  ) {
    return this.prisma.careerManagerNationalTeam.create({
      data: {
        ...data,
        careerManagerId,
        nationalTeamId,
        careerId,
        isActive: true,
      },
    });
  }

  fireManager(
    careerId: number,
    careerManagerNationalTeamId: number,
    data: FireManagerDto,
  ) {
    return this.prisma.careerManagerNationalTeam.updateMany({
      where: {
        id: careerManagerNationalTeamId,
        careerId,
      },
      data: {
        ...data,
        isActive: false,
      },
    });
  }

  renewManagerContract(
    careerManagerNationalTeamId: number,
    careerId: number,
    data: RenewManagerContractDto,
  ) {
    return this.prisma.careerManagerNationalTeam.updateMany({
      where: {
        id: careerManagerNationalTeamId,
        careerId,
      },
      data,
    });
  }

  fireAndHireManager(
    careerId: number,
    managerTeamId: number,
    nationalTeamId: number,
    careerManagerId: number,
    data: HireManagerDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const result = await tx.careerManagerNationalTeam.updateMany({
        where: {
          id: managerTeamId,
          careerId,
          isActive: true,
        },
        data: {
          endDate: data.startDate,
          isActive: false,
        },
      });

      if (result.count !== 1) throw new Error('Manager assignment not found');

      return tx.careerManagerNationalTeam.create({
        data: {
          ...data,
          nationalTeamId,
          careerManagerId,
          careerId,
        },
      });
    });
  }
}
