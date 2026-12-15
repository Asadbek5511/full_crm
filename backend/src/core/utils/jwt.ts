import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Roles } from '@prisma/client';

export type JwtPayload = {
  id: number;
  role: Roles;
};

@Injectable()
export class GenerateToken {
  constructor(private jwtService: JwtService) {}

  generateAccessToken(id: number, role: Roles): string {
    return this.jwtService.sign({ id, role }, { expiresIn: '30m' });
  }

  generateRefreshToken(id: number, role: Roles): string {
    return this.jwtService.sign({ id, role }, { expiresIn: '7d' });
  }

  verifyToken(token: string): JwtPayload {
    return this.jwtService.verify<JwtPayload>(token, {
      secret: process.env.JWT_SECRET,
    });
  }
}
