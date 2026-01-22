import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  InternalServerErrorException,
  NotFoundException,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { GenerateTokenDto } from './dto/generate_token.dto';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  create(@Body() createRoomDto: CreateRoomDto) {
    return this.roomsService.create(createRoomDto);
  }

  @Get()
  findAll() {
    return this.roomsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRoomDto: UpdateRoomDto) {
    return this.roomsService.update(+id, updateRoomDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.roomsService.remove(+id);
  }

  @Post('generate-token')
  async generate_token(@Body() generateTokenDto: GenerateTokenDto) {
    const { roomName, participantName } = generateTokenDto;

    if (!roomName || !participantName) {
      throw new NotFoundException('Room and Participant are required');
    }

    const token = await this.roomsService.generateToken(
      roomName,
      participantName,
    );

    return { token };
  }

  @Post('/livekit/webhook')
  webhook(@Headers('authorization') auth: string, @Body() body: any) {
    try {
      this.roomsService.webhook(auth, body);
    } catch (err) {
      console.log('error here');
      throw new InternalServerErrorException();
    }
  }
}
