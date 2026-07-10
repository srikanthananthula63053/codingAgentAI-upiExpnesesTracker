import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { Prisma, RoleName, User } from '@prisma/client';
import type { StringValue } from 'ms';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './types/jwt-payload.type';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ accessToken: string }> {
    const email = registerDto.email;
    const fullName = registerDto.fullName;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const role = await this.prisma.role.upsert({
      where: { name: RoleName.USER },
      update: {},
      create: {
        name: RoleName.USER,
        description: 'Default application user',
      },
    });

    const passwordHash = await argon2.hash(registerDto.password);

    let user: User;

    try {
      user = await this.prisma.user.create({
        data: {
          fullName,
          email,
          passwordHash,
          roleId: role.id,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }

    return {
      accessToken: await this.signAccessToken(user),
    };
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      loginDto.password,
    );

    if (!isPasswordValid || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      accessToken: await this.signAccessToken(user),
    };
  }

  async me(userId: string): Promise<Pick<User, 'id' | 'fullName' | 'email'>> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  private async signAccessToken(
    user: User & { role?: { name: RoleName } },
  ): Promise<string> {
    const roleName = user.role?.name ?? RoleName.USER;

    const payload: JwtPayload = {
      sub: user.id,
      role: roleName,
      email: user.email,
    };

    const accessTtl = this.configService.get<string>('JWT_ACCESS_TTL', '15m');

    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: accessTtl as StringValue,
    });
  }
}
