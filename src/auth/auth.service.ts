import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, isNull, and } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import * as schema from '../database/schema';
import { authAdmin } from '../database/schema';
import { DATABASE_CONNECTION } from '../database/database.module';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private db: NodePgDatabase<typeof schema>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const [admin] = await this.db
      .select()
      .from(authAdmin)
      .where(and(eq(authAdmin.username, username), isNull(authAdmin.deletedAt)));

    if (!admin) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = admin;
    return result;
  }

  async login(loginDto: LoginDto) {
    const admin = await this.validateUser(loginDto.username, loginDto.password);
    
    if (!admin) {
      throw new UnauthorizedException('Username atau password salah');
    }

    const payload = { username: admin.username, sub: admin.id };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: admin.id,
        username: admin.username,
      },
    };
  }

  async createAdmin(username: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [newAdmin] = await this.db
      .insert(authAdmin)
      .values({
        username,
        password: hashedPassword,
      })
      .returning();

    const { password: _, ...result } = newAdmin;
    return result;
  }
}