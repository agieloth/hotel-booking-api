import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RoomsModule } from './rooms/rooms.module.js';
import { ClientsModule } from './clients/clients.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { AvailabilityModule } from './availability/availability.module.js';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true}),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USER'),
        password: config.get('DB_password'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
      })
    }),
    RoomsModule,
    ClientsModule,
    ReservationsModule,
    AvailabilityModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
