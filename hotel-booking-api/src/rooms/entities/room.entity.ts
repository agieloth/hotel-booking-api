import {
    Column,
    DeleteDateColumn,
    Entity,
    Index,
    PrimaryGeneratedColumn,
} from "typeorm";

// Le numéro n'est unique que parmi les chambres non archivées :
// on peut recréer une chambre « 101 » après avoir archivé l'ancienne.
@Index('UQ_room_number_not_deleted', ['number'], {
    unique: true,
    where: '"deletedAt" IS NULL',
})
@Entity()
export class Room {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    number: string;

    @Column()
    type: string;

    @Column()
    capacity: number;

    @Column('decimal', { 
        precision: 10, 
        scale: 2,
        transformer: {
            to: (value: number) => value,
            from: (value: string) => parseFloat(value),
        }
    })
    pricePerNight: number;

    @Column({ default: true })
    isActive : boolean;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    deletedAt: Date | null;
}