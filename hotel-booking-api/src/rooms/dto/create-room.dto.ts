import {
    IsBoolean,
    IsIn,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';

export class CreateRoomDto {
    @IsString()
    @IsNotEmpty()
    number: string;

    @IsString()
    @IsNotEmpty()
    type: string;

    @IsInt()
    @Min(1)
    capacity: number;

    @IsNumber()
    @Min(0)
    pricePerNight: number;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}