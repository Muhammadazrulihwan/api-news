import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, isNull, and } from 'drizzle-orm';
import * as schema from '../database/schema';
import { authAdmin } from '../database/schema';
import { DATABASE_CONNECTION } from '../database/database.module';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private db: NodePgDatabase<typeof schema>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-this',
    });
  }

  async validate(payload: any) {
    const [admin] = await this.db
      .select()
      .from(authAdmin)
      .where(and(eq(authAdmin.id, payload.sub), isNull(authAdmin.deletedAt)));

    if (!admin) {
      return null;
    }

    return { userId: payload.sub, username: payload.username };
  }
}