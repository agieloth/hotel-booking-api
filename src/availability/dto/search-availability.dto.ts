import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export class SearchAvailabilityDto {
    @Matches(DATE_FORMAT, { message: 'checkIn doit être au format AAAA-MM-JJ' })
    checkIn: string;

    @Matches(DATE_FORMAT, { message: 'checkOut doit être au format AAAA-MM-JJ' })
    checkOut: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    guests: number = 1;
}