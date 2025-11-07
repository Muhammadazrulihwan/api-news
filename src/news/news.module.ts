import { Module } from '@nestjs/common';
import { NewsService } from './new.service';
import { NewsController } from './news.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [NewsController],
  providers: [NewsService],
})
export class NewsModule {}