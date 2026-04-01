import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductStatus } from './domain.types';
import { StoreService } from './store.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly store: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos os produtos' })
  list() {
    return this.store.listProducts();
  }

  @Get('approved')
  @ApiOperation({ summary: 'Listar produtos aprovados' })
  approved() {
    return this.store.listApprovedProducts();
  }

  @Post()
  @ApiOperation({ summary: 'Criar produto' })
  @ApiBody({ schema: { example: { code: 'CERVEJA-LATA', name: 'Cerveja Lata', category: 'Bebidas', description: 'Lata 350ml', price: 7.5, status: 'approved', createdBy: 'admin' } } })
  create(@Body() body: Record<string, unknown>) {
    return this.store.createProduct({
      code: String(body.code || ''),
      name: String(body.name || ''),
      category: String(body.category || ''),
      description: String(body.description || ''),
      price: Number(body.price),
      status: (body.status as ProductStatus) || 'approved',
      createdBy: String(body.createdBy || 'admin'),
    });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar produto' })
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.store.updateProduct(id, {
      code: body.code ? String(body.code) : undefined,
      name: body.name ? String(body.name) : undefined,
      category: body.category ? String(body.category) : undefined,
      description: body.description ? String(body.description) : undefined,
      price: body.price != null ? Number(body.price) : undefined,
      status: body.status as ProductStatus | undefined,
    });
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualizar status do produto' })
  updateStatus(@Param('id') id: string, @Body() body: { status: ProductStatus }) {
    return this.store.updateProductStatus(id, body.status);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir produto' })
  remove(@Param('id') id: string) {
    return this.store.deleteProduct(id);
  }
}
