import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { StoreService } from './store.service';

@ApiTags('users-rh')
@Controller('users/:userId/rh')
export class RhController {
  constructor(private readonly store: StoreService) {}

  @Get('documents')
  @ApiOperation({ summary: 'Listar documentos de RH do funcionario' })
  listDocuments(@Param('userId') userId: string) {
    return this.store.listRhDocuments(userId);
  }

  @Post('documents')
  @ApiOperation({ summary: 'Adicionar documento por link de referencia' })
  @ApiBody({
    schema: {
      example: {
        title: 'Contrato de trabalho',
        category: 'Contrato',
        description: 'Assinado em cartorio',
        referenceUrl: 'https://drive.google.com/...',
      },
    },
  })
  addDocument(@Param('userId') userId: string, @Body() body: Record<string, unknown>) {
    return this.store.addRhDocument(userId, {
      title: String(body.title || ''),
      category: String(body.category || 'Geral'),
      description: String(body.description || ''),
      referenceUrl: body.referenceUrl ? String(body.referenceUrl) : undefined,
    });
  }

  @Post('documents/upload')
  @ApiOperation({ summary: 'Adicionar documento por upload de arquivo' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'file'],
      properties: {
        title: { type: 'string', example: 'RG frente' },
        category: { type: 'string', example: 'Documento pessoal' },
        description: { type: 'string', example: 'Foto legivel' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadDocument(
    @Param('userId') userId: string,
    @Body() body: Record<string, unknown>,
    @UploadedFile() file?: { originalname: string; mimetype: string; size: number; buffer: Buffer },
  ) {
    return this.store.addRhDocument(userId, {
      title: String(body.title || ''),
      category: String(body.category || 'Geral'),
      description: String(body.description || ''),
      fileName: file?.originalname,
      fileType: file?.mimetype,
      fileSize: file?.size,
      fileBase64: file ? file.buffer.toString('base64') : undefined,
    });
  }

  @Get('documents/:documentId/file')
  @ApiOperation({ summary: 'Baixar arquivo de um documento de RH' })
  downloadDocumentFile(
    @Param('userId') userId: string,
    @Param('documentId') documentId: string,
    @Res() res: Response,
  ) {
    const file = this.store.getRhDocumentFile(userId, documentId);
    res.setHeader('Content-Type', file.fileType);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`);
    res.send(file.fileBuffer);
  }

  @Delete('documents/:documentId')
  @ApiOperation({ summary: 'Remover documento de RH' })
  removeDocument(@Param('userId') userId: string, @Param('documentId') documentId: string) {
    return this.store.removeRhDocument(userId, documentId);
  }

  @Get('notes')
  @ApiOperation({ summary: 'Listar anotacoes de RH do funcionario' })
  listNotes(@Param('userId') userId: string) {
    return this.store.listRhNotes(userId);
  }

  @Post('notes')
  @ApiOperation({ summary: 'Adicionar anotacao de RH do funcionario' })
  @ApiBody({ schema: { example: { content: 'Funcionario recebeu EPI completo', createdBy: 'Gabriella' } } })
  addNote(@Param('userId') userId: string, @Body() body: Record<string, unknown>) {
    return this.store.addRhNote(userId, {
      content: String(body.content || ''),
      createdBy: body.createdBy ? String(body.createdBy) : undefined,
    });
  }

  @Delete('notes/:noteId')
  @ApiOperation({ summary: 'Remover anotacao de RH' })
  removeNote(@Param('userId') userId: string, @Param('noteId') noteId: string) {
    return this.store.removeRhNote(userId, noteId);
  }

  @Get('payroll')
  @ApiOperation({ summary: 'Listar folha mensal do funcionario' })
  listPayroll(@Param('userId') userId: string) {
    return this.store.listRhPayroll(userId);
  }

  @Post('payroll')
  @ApiOperation({ summary: 'Salvar/atualizar folha mensal do funcionario' })
  @ApiBody({
    schema: {
      example: {
        monthKey: '2026-04',
        baseSalary: 2200,
        voucherQuantity: 10,
        voucherAmount: 300,
        paidCash: 200,
        paidBank: 1500,
        bonuses: 100,
        discounts: 50,
        notes: 'Mes com plantao extra',
      },
    },
  })
  savePayroll(@Param('userId') userId: string, @Body() body: Record<string, unknown>) {
    return this.store.saveRhPayrollMonth(userId, {
      monthKey: String(body.monthKey || ''),
      baseSalary: Number(body.baseSalary ?? 0),
      voucherQuantity: Number(body.voucherQuantity ?? 0),
      voucherAmount: Number(body.voucherAmount ?? 0),
      paidCash: Number(body.paidCash ?? 0),
      paidBank: Number(body.paidBank ?? 0),
      bonuses: Number(body.bonuses ?? 0),
      discounts: Number(body.discounts ?? 0),
      notes: String(body.notes || ''),
    });
  }

  @Delete('payroll/:monthKey')
  @ApiOperation({ summary: 'Remover folha de um mes especifico' })
  removePayroll(@Param('userId') userId: string, @Param('monthKey') monthKey: string) {
    return this.store.removeRhPayrollMonth(userId, monthKey);
  }
}
