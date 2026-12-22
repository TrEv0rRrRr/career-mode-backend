import { PlayerClub, Transfer, TransferType } from '@prisma/client';
import { CreateTransferDto } from '../dto/create-transfer.dto.ts';

export interface TransfersRepositoryContract {
  playerExists(playerId: number): Promise<boolean>;

  clubExists(clubId: number): Promise<boolean>;

  findCurrentClub(
    playerId: number,
    careerId: number,
  ): Promise<PlayerClub | null>;

  findById(id: number, careerId: number): Promise<Transfer | null>;

  findAll(careerId: number): Promise<Transfer[]>;

  findByType(type: TransferType, careerId: number): Promise<Transfer[]>;

  completeTransfer(
    currentClub: PlayerClub | null,
    data: CreateTransferDto,
    type: TransferType,
    careerId: number,
  ): Promise<unknown>;

  deleteTransfer(id: number, careerId: number): Promise<unknown>;
}
