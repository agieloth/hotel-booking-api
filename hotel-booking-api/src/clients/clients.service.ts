import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { UpdateClientDto } from './dto/update-client.dto.js';
import { Reservation } from '../reservations/entities/reservation.entity.js';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly repo: Repository<Client>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const client = await this.repo.findOneBy({ id });
    if (!client) throw new NotFoundException(`Client ${id} introuvable`);
    return client;
  }

  async create(dto: CreateClientDto) {
    const exists = await this.repo.findOneBy({ email: dto.email });
    if (exists) {
      throw new ConflictException(`L'email ${dto.email} est déjà utilisé.`);
    }
    const client = this.repo.create(dto);
    return this.repo.save(client);
  }

  async update(id: number, dto: UpdateClientDto) {
    const client = await this.findOne(id);
    if (dto.email && dto.email !== client.email) {
      const exists = await this.repo.findOneBy({ email: dto.email });
      if (exists) {
        throw new ConflictException(`L'email ${dto.email} est déjà utilisé`);
      }
    }
    Object.assign(client, dto);
    return this.repo.save(client);
  }

  async remove(id: number) {
    const client = await this.findOne(id);

    const reservations = await this.repo.manager.count(Reservation, {
      where: { clientId: id },
    });
    if (reservations > 0) {
      throw new ConflictException(
        `Impossible de supprimer ${client.firstName} ${client.lastName} : ce client a ${reservations} réservation(s)`,
      );
    }

    await this.repo.remove(client);
    return { deleted: true };
  }
}
