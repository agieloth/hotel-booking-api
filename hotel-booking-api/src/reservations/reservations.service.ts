import { 
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './entities/reservation.entity.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { RoomsService } from '../rooms/rooms.service.js';
import { ClientsService } from '../clients/clients.service.js';
import { nightsBetween, todayIso } from '../common/dates.js';

@Injectable()
export class ReservationsService {
    constructor(
        @InjectRepository(Reservation)
        private readonly repo: Repository<Reservation>,
        private readonly roomsService: RoomsService,
        private readonly clientsService: ClientsService,
    ) {}

    findAll() {
        return this.repo.find({
            relations: { client: true, room: true },
            // Inclut les chambres archivées pour garder l'historique lisible
            withDeleted: true,
            order: { checkIn: 'ASC' },
        });
    }

    async findOne(id: number) {
        const reservation = await this.repo.findOne({
            where: { id },
            relations: { client: true, room: true },
            withDeleted: true,
        });
        if (!reservation) {
            throw new NotFoundException(`Réservation ${id} introuvable`);
        }
        return reservation;
    }

    private async hasConflict(roomId: number, checkIn: string, checkOut: string) {
        const count = await this.repo
            .createQueryBuilder('r')
            .where('r.roomId = :roomId', { roomId })
            .andWhere('r.status != :cancelled', {
                cancelled: ReservationStatus.CANCELLED,
            })
            .andWhere('r.checkIn < :checkOut', { checkOut })
            .andWhere('r.checkOut > :checkIn', { checkIn })
            .getCount();
        return count > 0;
    }

    async create(dto: CreateReservationDto) {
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
        if (dto.checkIn < todayIso()) {
            throw new BadRequestException("La date d'arrivée est dans le passé");
        }

        const client = await this.clientsService.findOne(dto.clientId);
        const room = await this.roomsService.findOne(dto.roomId);

        if (!room.isActive) {
            throw new BadRequestException(`La chambre ${room.number} est indisponible`);
        }

        if (dto.guests > room.capacity) {
            throw new BadRequestException(
                `La chambre ${room.number} accepte ${room.capacity} personne(s) maximum`,
            );
        }

        if (await this.hasConflict(room.id, dto.checkIn, dto.checkOut)) {
            throw new ConflictException(
                `La chambre ${room.number} est déjà réservée sur cette période`,
            );
        }

        const nights = nightsBetween(dto.checkIn, dto.checkOut);
        const reservation = this.repo.create({
            clientId: client.id,
            roomId: room.id,
            checkIn: dto.checkIn,
            checkOut: dto.checkOut,
            guests: dto.guests,
            totalPrice: nights * room.pricePerNight,
        });
        const saved = await this.repo.save(reservation);
        return this.findOne(saved.id);
    }

    async cancel(id: number) {
        const reservation = await this.findOne(id);
        if (reservation.status === ReservationStatus.CANCELLED) {
            throw new BadRequestException('Cette réservation est déjà annulée');
        }
        reservation.status = ReservationStatus.CANCELLED;
        return this.repo.save(reservation);
    }
}