import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateNewsDto {
  @ApiProperty({ example: 'Judul Berita', description: 'Judul berita yang menarik' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Isi berita lengkap...', description: 'Deskripsi panjang berita' })
  @IsNotEmpty()
  @IsString()
  description: string;
}
