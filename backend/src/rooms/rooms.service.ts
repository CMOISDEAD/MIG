import { Injectable } from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { AccessToken, WebhookReceiver } from 'livekit-server-sdk';
import { PrismaService } from '../prisma/prisma.service';
import { Room } from '@prisma/client';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  webhookReceiver = new WebhookReceiver(
    process.env.LIVEKIT_API_KEY || 'devkey',
    process.env.LIVEKIT_API_SECRET || 'secret',
  );

  async create(createRoomDto: CreateRoomDto): Promise<Room> {
    return await this.prisma.room.create({
      data: createRoomDto,
    });
  }

  async findAll(): Promise<Room[]> {
    return await this.prisma.room.findMany();
  }

  async findOne(id: number): Promise<Room | null> {
    return await this.prisma.room.findUnique({ where: { id } });
  }

  async update(id: number, updateRoomDto: UpdateRoomDto): Promise<Room> {
    return await this.prisma.room.update({
      where: { id },
      data: updateRoomDto,
    });
  }

  remove(id: number) {
    return this.prisma.room.delete({ where: { id } });
  }

  async generateToken(room: string, participant: string) {
    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY || 'devkey',
      process.env.LIVEKIT_API_SECRET || 'secret',
      {
        identity: participant,
      },
    );

    at.addGrant({
      roomJoin: true,
      room,
    });

    const token = await at.toJwt();

    return token;
  }

  async webhook(auth: string, body: any) {
    const event = await this.webhookReceiver.receive(body, auth);
    console.log('webhook:', event);
  }
}
