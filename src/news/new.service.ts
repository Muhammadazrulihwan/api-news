import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DATABASE_CONNECTION } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { news } from '../database/schema';
import { eq, isNull, and } from 'drizzle-orm';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Injectable()
export class NewsService {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private db: NodePgDatabase<typeof schema>,
  ) {}

  async create(createNewsDto: CreateNewsDto) {
    const [newNews] = await this.db
      .insert(news)
      .values(createNewsDto)
      .returning();
    return newNews;
  }

  async findAll() {
    return await this.db
      .select()
      .from(news)
      .where(isNull(news.deletedAt));
  }

  async findOne(id: string) {
    const [result] = await this.db
      .select()
      .from(news)
      .where(and(eq(news.id, id), isNull(news.deletedAt)));

    if (!result) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    return result;
  }

  async update(id: string, updateNewsDto: UpdateNewsDto) {
    await this.findOne(id); // Check if exists

    const [updated] = await this.db
      .update(news)
      .set({
        ...updateNewsDto,
        updatedAt: new Date(),
      })
      .where(eq(news.id, id))
      .returning();

    return updated;
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    const [deleted] = await this.db
      .update(news)
      .set({
        deletedAt: new Date(),
      })
      .where(eq(news.id, id))
      .returning();

    return deleted;
  }

  async hardDelete(id: string) {
    await this.findOne(id); // Check if exists

    await this.db.delete(news).where(eq(news.id, id));

    return { message: 'News permanently deleted' };
  }
}