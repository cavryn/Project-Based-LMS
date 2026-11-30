import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // Cek duplikasi email
    const existingEmail = await this.em.findOne(User, { email: dto.email });
    if (existingEmail) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Cek duplikasi identifier (NIM/NIDN)
    const existingIdentifier = await this.em.findOne(User, {
      identifier: dto.identifier,
    });
    if (existingIdentifier) {
      throw new ConflictException('Identifier (NIM/NIDN) sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.em.create(User, {
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: dto.role,
      identifier: dto.identifier,
      institution: dto.institution ?? null,
      studyProgram: dto.studyProgram ?? null,
      phone: dto.phone ?? null,
      foto: null,
      isActive: true,
    });

    await this.em.persistAndFlush(user);

    return {
      message: 'Registrasi berhasil',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async login(dto: LoginDto) {
    // Cari user by email ATAU identifier
    const user = await this.em.findOne(User, {
      $or: [{ email: dto.identity }, { identifier: dto.identity }],
    });

    if (!user) {
      throw new UnauthorizedException('Email/NIM/NIDN atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email/NIM/NIDN atau password salah');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        identifier: user.identifier,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.em.findOneOrFail(User, { id: userId });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pw, ...safeUser } = user as User & {
      password: string;
    };
    return safeUser;
  }
}
