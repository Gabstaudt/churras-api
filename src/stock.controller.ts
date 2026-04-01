import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StoreService } from './store.service';

@ApiTags('stock')
@Controller('stock')
export class StockController {
  constructor(private readonly store: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Listar estoque atual' })
  list() {
    return this.store.listStock();
  }

  @Post('entry')
  @ApiOperation({ summary: 'Registrar entrada no estoque' })
  @ApiBody({ schema: { example: { query: 'CERVEJA', quantity: 10 } } })
  entry(@Body() body: { query: string; quantity: number }) {
    return this.store.addStock(body.query, Number(body.quantity));
  }

  @Post('exit')
  @ApiOperation({ summary: 'Registrar saida no estoque' })
  @ApiBody({ schema: { example: { query: 'CERVEJA-LATA', quantity: 2 } } })
  exit(@Body() body: { query: string; quantity: number }) {
    return this.store.removeStock(body.query, Number(body.quantity));
  }

  @Patch(':productCode')
  @ApiOperation({ summary: 'Ajustar quantidade manual de um item de estoque' })
  updateQuantity(@Param('productCode') productCode: string, @Body() body: { quantity: number }) {
    return this.store.updateStockQuantity(productCode, Number(body.quantity));
  }
}
