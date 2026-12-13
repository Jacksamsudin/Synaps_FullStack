
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ParseTaskDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Deskripsi tugas harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi tugas tidak boleh kosong' })
  @MinLength(5, {
    message: 'Deskripsi tugas minimal 5 karakter',
  })
  @MaxLength(500, {
    message: 'Deskripsi tugas maksimal 500 karakter',
  })
  prompt: string;
}
