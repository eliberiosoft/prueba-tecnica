import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { JwtPayload } from '../auth/jwt-payload';
import { Role } from '../users/role.enum';
import { ProductInputDto } from './dto/product-input.dto';
import type { ProductPageDto } from './dto/product-page.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { productIdPipe } from './product-id.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  listProducts(@Query() query: ProductQueryDto): Promise<ProductPageDto> {
    return this.products.listProducts(query);
  }

  @Get(':id')
  getProduct(@Param('id', productIdPipe) id: number): Promise<ProductResponseDto> {
    return this.products.getProduct(id);
  }

  @Post()
  @Roles(Role.Admin)
  createProduct(
    @Body() input: ProductInputDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ProductResponseDto> {
    return this.products.createProduct(input, user);
  }

  @Put(':id')
  @Roles(Role.Admin)
  updateProduct(
    @Param('id', productIdPipe) id: number,
    @Body() input: ProductInputDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ProductResponseDto> {
    return this.products.updateProduct(id, input, user);
  }

  @Delete(':id')
  @Roles(Role.Admin)
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProduct(@Param('id', productIdPipe) id: number): Promise<void> {
    return this.products.deleteProduct(id);
  }
}
