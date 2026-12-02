import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { UPC_PATTERN } from '../../common/upc/upc';
import { Trim } from '../../common/validation/trim.transform';

export const DESCRIPTION_MAX_LENGTH = 255;

export class ProductInputDto {
  @Trim()
  @IsString({ message: 'El código UPC debe ser texto' })
  @IsNotEmpty({ message: 'El código UPC es obligatorio' })
  @Matches(UPC_PATTERN, { message: 'El código UPC debe tener exactamente 12 dígitos' })
  upcCode!: string;

  @Trim()
  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  @MaxLength(DESCRIPTION_MAX_LENGTH, {
    message: `La descripción no puede superar ${DESCRIPTION_MAX_LENGTH} caracteres`,
  })
  upcDescription?: string | null;

  @Trim()
  @IsString({ message: 'La categoría debe ser texto' })
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  categoryCode!: string;

  @Trim()
  @IsString({ message: 'La subcategoría debe ser texto' })
  @IsNotEmpty({ message: 'La subcategoría es obligatoria' })
  subCategoryCode!: string;
}
