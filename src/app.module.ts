import { Module } from '@nestjs/common';
import { NewsModule } from './news/news.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [DatabaseModule, NewsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}