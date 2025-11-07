import { Module } from '@nestjs/common';
import { NewsModule } from './news/news.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module'; 

@Module({
  imports: [DatabaseModule, AuthModule, NewsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}