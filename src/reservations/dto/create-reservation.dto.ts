import { IsInt, Matches, Min } from 'class-validator';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export class CreateReservationDto {
    @IsInt()
    @Min(1)
    clientId: number;

    @IsInt()
    @Min(1)
    roomId: number;

    @Matches(DATE_FORMAT, { message: 'checkIn doit être au format AAAA-MM-JJ' })
    checkIn: string;

    @Matches(DATE_FORMAT, { message: 'checkOut doit être au format AAAA-MM-JJ' })
    checkOut: string;

    @IsInt()
    @Min(1)
    guests: number;
}