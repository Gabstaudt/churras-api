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

  @Get('history')
  @ApiOperation({ summary: 'Listar historico de movimentacoes do estoque' })
  history() {
    return this.store.listStockHistory();
  }

  @Post('entry')
  @ApiOperation({ summary: 'Registrar entrada no estoque' })
  @ApiBody({ schema: { example: { query: 'CERVEJA', quantity: 10, actorName: 'Carlos', actorCode: 'carlos', source: 'employee' } } })
  entry(@Body() body: { query: string; quantity: number; actorName?: string; actorCode?: string; source?: 'employee' | 'admin' | 'system' }) {
    return this.store.addStock(body.query, Number(body.quantity), {
      actorName: body.actorName,
      actorCode: body.actorCode,
      source: body.source,
    });
  }

  @Post('exit')
  @ApiOperation({ summary: 'Registrar saida no estoque' })
  @ApiBody({ schema: { example: { query: 'CERVEJA-LATA', quantity: 2, actorName: 'Carlos', actorCode: 'carlos', source: 'employee' } } })
  exit(@Body() body: { query: string; quantity: number; actorName?: string; actorCode?: string; source?: 'employee' | 'admin' | 'system' }) {
    return this.store.removeStock(body.query, Number(body.quantity), {
      actorName: body.actorName,
      actorCode: body.actorCode,
      source: body.source,
    });
  }

  @Get('exits/pending')
  @ApiOperation({ summary: 'Listar retiradas pendentes de pagamento' })
  listPendingExits() {
    return this.store.listPendingStockExits();
  }

  @Get('exits/barcode/:barcode')
  @ApiOperation({ summary: 'Buscar retirada pelo barcode' })
  findByBarcode(@Param('barcode') barcode: string) {
    return this.store.findPendingExitByBarcode(barcode);
  }

  @Post('checkout/finalize')
  @ApiOperation({ summary: 'Finalizar pagamento de etiquetas (barcodes)' })
  @ApiBody({
    schema: {
      example: {
        barcodes: ['CHX-ABC123', 'CHX-XYZ987'],
        paidBy: 'Caixa 1',
      },
    },
  })
  finalizeCheckout(@Body() body: { barcodes: string[]; paidBy?: string }) {
    return this.store.finalizeCheckoutByBarcodes(body.barcodes, body.paidBy);
  }

  @Patch(':productCode')
  @ApiOperation({ summary: 'Ajustar quantidade manual de um item de estoque' })
  updateQuantity(@Param('productCode') productCode: string, @Body() body: { quantity: number }) {
    return this.store.updateStockQuantity(productCode, Number(body.quantity));
  }
}
