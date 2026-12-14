import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Not, Repository} from 'typeorm';
import { Room } from '../rooms/entities/room.entity.js';
import {
    Reservation,
    ReservationStatus,
} from '../reservations/entities/reservation.entity.js';
import { SearchAvailabilityDto } from './dto/search-availability.dto.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class AvailabilityService {
    constructor(
        @InjectRepository(Room)
        private readonly roomRepo: Repository<Room>,
        @InjectRepository(Reservation)
        private readonly reservationRepo: Repository<Reservation>,
    ) {}

    async search(dto: SearchAvailabilityDto) {
        const start = Date.parse(dto.checkIn);
        const end = Date.parse(dto.checkOut);
        if (Number.isNaN(start) || Number.isNaN(end)) {
            throw new BadRequestException('Dates invalides');
        }

        if (end <= start) {
            throw new BadRequestException(
                "La date de départ doit être après la date d'arrivée",
            );
        }

        // 1. Chambres occupées sur la période demandée
        const busy = await this.reservationRepo
            .createQueryBuilder('r')
            .select('DISTINCT r.roomId', 'roomId')
            .where('r.status != :cancelled', {
                cancelled: ReservationStatus.CANCELLED,
            })
            .andWhere('r.checkIn < :checkOut', { checkOut: dto.checkOut })
            .andWhere('r.checkOut > :checkIn', { checkIn: dto.checkIn })
            .getRawMany<{ roomId: number }>();
        
            const busyIds = busy.map((row) => row.roomId);

            // 2. Chambres actives, assez grandes et pas dans la liste des occupées
            const rooms = await this.roomRepo.find({
                where: {
                    isActive: true,
                    capacity: MoreThanOrEqual(dto.guests),
                    ...(busyIds.length > 0 ? { id: Not(In(busyIds)) } : {}),
                },
                order: { number: 'ASC' },
            });

            const nights = Math.round((end - start) / MS_PER_DAY);
            return {
                checkIn: dto.checkIn,
                checkOut: dto.checkOut,
                guests: dto.guests,
                nights,
                rooms: rooms.map((room) => ({
                    ...room,
                    totalPrice: nights * room.pricePerNight,
                })),
            };
    }
}
