import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';

@Injectable()
export class RoomsService {
    constructor(
        @InjectRepository(Room)
        private readonly repo: Repository <Room>,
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

    async remove(id: number) {
        const room = await this.findOne(id);
        await this.repo.remove(room);
        return { deleted: true };
    }
}
