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
    try {
      await this.repo.remove(client);
    } catch (error) {
      const err = error as { code?: string; driverError?: { code?: string } };
      const code = err.driverError?.code ?? err.code;
      // 23503 = violation de clé étrangère dans PostgreSQL
      if (code === '23503') {
        throw new ConflictException(
          'Impossible de supprimer un client qui a des réservations',
        );
      }
      throw error;
    }
    return { deleted: true };
  }
}
