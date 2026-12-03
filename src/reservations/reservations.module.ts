import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';
import { Reservation } from './entities/reservation.entity.js'
import { RoomsModule } from '../rooms/rooms.module.js';
import { ClientsModule } from '../clients/clients.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation]), RoomsModule, ClientsModule],
  controllers: [ReservationsController],
  providers: [ReservationsService]
})
export class ReservationsModule {}
