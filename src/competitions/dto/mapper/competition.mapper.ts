import {
  Club,
  Competition,
  CompetitionParticipant,
  CompetitionType,
} from '@prisma/client';
import { CompetitionEditionWithRelations } from '../../competitions.repository.ts';
import {
  CompetitionEditionResponseDto,
  CompetitionResponseDto,
  ParticipantClub,
} from '../response/competition-response.dto.ts';

type ParticipantClubType = CompetitionParticipant & {
  club: Club;
};

export class CompetitionMapper {
  static toResponse(competition: Competition): CompetitionResponseDto {
    return {
      id: competition.id,
      name: competition.name,
      type: competition.type,
      format: competition.format,
      countryId: competition.countryId,
      confederation: competition.confederation,
    };
  }

  static editionsToResponse(
    cE: CompetitionEditionWithRelations,
  ): CompetitionEditionResponseDto {
    const isANationalTeamsCompetition =
      cE.competition.type === CompetitionType.NATIONAL_TEAMS;

    const participantClubs: ParticipantClub[] = cE.competitionParticipants.map(
      (pt) => ({
        points: pt.points,
        position: pt.position,
        group: pt.group,
        played: pt.played,
        wins: pt.wins,
        draws: pt.draws,
        losses: pt.losses,
        gf: pt.gf,
        ga: pt.ga,
        gd: pt.gd,
        club: {
          id: pt.clubId,
          name: pt.club.name,
          countryId: pt.club.countryId,
          confederation: pt.club.confederation,
        },
      }),
    );

    const participantNationalTeams = cE.nationalTeamParticipants.map(
      (participant) => ({
        points: participant.points,
        position: participant.position,
        group: participant.group,
        played: participant.played,
        wins: participant.wins,
        draws: participant.draws,
        losses: participant.losses,
        gf: participant.gf,
        ga: participant.ga,
        gd: participant.gd,
        nationalTeam: {
          id: participant.nationalTeamId,
          name: participant.nationalTeam.name,
          confederation: participant.nationalTeam.confederation,
          countryId: participant.nationalTeam.countryId,
        },
      }),
    );

    const winnerClub = {
      id: cE.winnerClubId,
      name: cE.winnerClub?.name,
      countryId: cE.winnerClub?.countryId,
      confederation: cE.winnerClub?.confederation,
    };
    const runnerUpClub = {
      id: cE.runnerUpClubId,
      name: cE.runnerUpClub?.name,
      countryId: cE.runnerUpClub?.countryId,
      confederation: cE.runnerUpClub?.confederation,
    };
    const winnerNationalTeam = {
      id: cE.winnerNationalTeamId,
      name: cE.winnerNationalTeam?.name,
      confederation: cE.winnerNationalTeam?.confederation,
      countryId: cE.winnerNationalTeam?.countryId,
    };
    const runnerUpNationalTeam = {
      id: cE.runnerUpNationalTeamId,
      name: cE.runnerUpNationalTeam?.name,
      confederation: cE.runnerUpNationalTeam?.confederation,
      countryId: cE.runnerUpNationalTeam?.countryId,
    };

    return {
      id: cE.id,
      season: cE.season.code,
      competition: {
        id: cE.competitionId,
        name: cE.competition.name,
        type: cE.competition.type,
        format: cE.competition.format,
        countryId: cE.competition.countryId,
        confederation: cE.competition.confederation,
      },
      finalStadium: {
        id: cE.finalStadiumId,
        name: cE.stadium?.name,
        countryId: cE.stadium?.countryId,
        capacity: cE.stadium?.capacity,
      },
      ...(isANationalTeamsCompetition
        ? {
            winnerNationalTeam,
            runnerUpNationalTeam,
            participantNationalTeams,
          }
        : { winnerClub, runnerUpClub, participantClubs }),
    };
  }

  static mapParticipantClubs(pt: ParticipantClubType): ParticipantClub {
    return {
      points: pt.points,
      position: pt.position,
      group: pt.group,
      played: pt.played,
      wins: pt.wins,
      draws: pt.draws,
      losses: pt.losses,
      gf: pt.gf,
      ga: pt.ga,
      gd: pt.gd,
      club: {
        id: pt.clubId,
        name: pt.club.name,
        countryId: pt.club.countryId,
        confederation: pt.club.confederation,
      },
    };
  }
}
