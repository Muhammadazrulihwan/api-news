import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateNewsDto {
  @ApiPropertyOptional({ example: 'Judul baru', description: 'Judul yang diperbarui' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'Isi baru berita', description: 'Deskripsi yang diperbarui' })
  @IsOptional()
  @IsString()
  description?: string;
}
