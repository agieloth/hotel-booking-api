import { PartialType } from "@nestjs/mapped-types";
import { CreateClientDto } from "./create-client.dto.js";
// import { UpdateRoomDto } from '../../rooms/dto/update-room.dto';

export class UpdateClientDto extends PartialType(CreateClientDto) {}