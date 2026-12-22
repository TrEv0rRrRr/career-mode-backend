import { PlayerClub, Transfer, TransferType } from '@prisma/client';
import { CreateTransferDto } from '../dto/create-transfer.dto.ts';

export interface TransfersRepositoryContract {
  playerExists(playerId: number): Promise<boolean>;

  clubExists(clubId: number): Promise<boolean>;

  findCurrentClub(
    playerId: number,
    careerId: number,
  ): Promise<PlayerClub | null>;

  findById(id: number): Promise<Transfer | null>;

  findAll(): Promise<Transfer[]>;

  findByType(type: TransferType): Promise<Transfer[]>;

  completeTransfer(
    currentClub: PlayerClub | null,
    data: CreateTransferDto,
    type: TransferType,
    careerId: number,
  ): Promise<unknown>;

  deleteTransfer(id: number): Promise<unknown>;
}
