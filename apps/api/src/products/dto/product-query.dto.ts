import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const SEARCH_MAX_LENGTH = 100;
export const MAX_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / MAX_PAGE_SIZE);

const toOptionalText = (value: unknown): unknown =>
  typeof value === 'string' ? value.trim() || undefined : value;

const toOptionalCode = (value: unknown): unknown => {
  const text = toOptionalText(value);
  return typeof text === 'string' ? text.toUpperCase() : text;
};

export class ProductQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page debe ser un número entero' })
  @Min(1, { message: 'page debe ser mayor o igual a 1' })
  @Max(MAX_PAGE, { message: `page no puede ser mayor que ${MAX_PAGE}` })
  page: number = DEFAULT_PAGE;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'pageSize debe ser un número entero' })
  @Min(1, { message: 'pageSize debe ser mayor o igual a 1' })
  @Max(MAX_PAGE_SIZE, { message: `pageSize no puede ser mayor que ${MAX_PAGE_SIZE}` })
  pageSize: number = DEFAULT_PAGE_SIZE;

  @Transform(({ value }: { value: unknown }) => toOptionalText(value))
  @IsOptional()
  @IsString({ message: 'search debe ser texto' })
  @MaxLength(SEARCH_MAX_LENGTH, {
    message: `search no puede superar ${SEARCH_MAX_LENGTH} caracteres`,
  })
  search?: string;

  @Transform(({ value }: { value: unknown }) => toOptionalCode(value))
  @IsOptional()
  @IsString({ message: 'categoryCode debe ser texto' })
  categoryCode?: string;

  @Transform(({ value }: { value: unknown }) => toOptionalCode(value))
  @IsOptional()
  @IsString({ message: 'subCategoryCode debe ser texto' })
  subCategoryCode?: string;
}
