import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user)
      throw new NotFoundException(`User with email: ${email} is not found`);

    const hashed = password; // TODO: hash passwords...

    if (hashed !== user.password)
      throw new UnauthorizedException('invalid credentials');

    return user;
  }

  register() {}

  recoverPassword() {}
}
