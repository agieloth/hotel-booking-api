import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm'
import { Client } from '../../clients/entities/client.entity.js'
import { Room } from '../../rooms/entities/room.entity.js'

export enum ReservationStatus {
    CONFIRMED = 'confirmed',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
}

@Entity()
export class Reservation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    clientId: number;

    @ManyToOne(() => Client, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'clientId' })
    client: Client;

    @Column()
    roomId: number;

    @ManyToOne(() => Room, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'roomId' })
    room: Room;

    @Column({ type: 'date' })
    checkIn: string;

    @Column({ type: 'date' })
    checkOut: string;

    @Column()
    guests: number;

    @Column('decimal', {
        precision: 10,
        scale: 2,
        transformer: {
            to: (value: number) => value,
            from: (value: string) => parseFloat(value),
        },
    })
    totalPrice: number;

    @Column({
        type: 'enum',
        enum: ReservationStatus,
        default: ReservationStatus.CONFIRMED,
    })
    status: ReservationStatus;

    @CreateDateColumn()
    createdAt: Date;
}