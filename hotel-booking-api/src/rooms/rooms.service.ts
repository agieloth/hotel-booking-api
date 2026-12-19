import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Room } from './entities/room.entity.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { DataSource, MoreThanOrEqual, QueryFailedError, Repository } from 'typeorm';
import {
    Reservation,
    ReservationStatus,
} from '../reservations/entities/reservation.entity.js';
import { todayIso } from '../common/dates.js';

export interface RoomDeletionResult {
    deleted: true;
    archived: boolean;
}

@Injectable()
export class RoomsService {
    constructor(
        @InjectRepository(Room)
        private readonly repo: Repository<Room>,
        private readonly dataSource: DataSource,
    ) {}

    findAll() {
        return this.repo.find();
    }

    async findOne(id: number) {
        const room = await this.repo.findOneBy({ id });
        if (!room) throw new NotFoundException(`Chambre ${id} introuvable`);
        return room;
    }

    async create(dto: CreateRoomDto) {
        const exists = await this.repo.findOneBy({ number: dto.number });
        if (exists) {
            throw new ConflictException(`La chambre ${dto.number} existe déjà.`);
        }
        const room = this.repo.create(dto);
        return this.repo.save(room);
    }

    async update(id: number, dto: UpdateRoomDto) {
        const room = await this.findOne(id);
        if (dto.number && dto.number !== room.number) {
            const exists = await this.repo.findOneBy({ number: dto.number });
            if (exists) {
                throw new ConflictException(`La chambre ${dto.number} existe déjà`);
            }
        }
        Object.assign(room, dto);
        return this.repo.save(room);
    }

    async remove(id: number): Promise<RoomDeletionResult> {
        try {
            return await this.dataSource.transaction(async (manager) => {
                const room = await manager.findOne(Room, {
                    where: { id },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!room) throw new NotFoundException(`Chambre ${id} introuvable`);

                const upcoming = await manager.count(Reservation, {
                    where: {
                        roomId: id,
                        status: ReservationStatus.CONFIRMED,
                        checkOut: MoreThanOrEqual(todayIso()),
                    },
                });
                if (upcoming > 0) {
                    throw new ConflictException(
                        `La chambre ${room.number} a ${upcoming} réservation(s) en cours ou à venir. ` +
                            'Annulez-les ou désactivez la chambre.',
                    );
                }

                const history = await manager.count(Reservation, {
                    where: { roomId: id },
                });
                if (history === 0) {
                    await manager.remove(room);
                    return { deleted: true, archived: false };
                }

                await manager.softRemove(room);
                return { deleted: true, archived: true };
            });
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                (error.driverError as { code?: string })?.code === '23503'
            ) {
                throw new ConflictException(
                    'Impossible de supprimer une chambre qui a des réservations',
                );
            }
            throw error;
        }
    }
}