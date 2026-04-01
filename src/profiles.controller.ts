import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StoreService } from './store.service';

@ApiTags('profiles')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly store: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Listar perfis de usuario' })
  list() {
    return this.store.listProfiles();
  }

  @Post()
  @ApiOperation({ summary: 'Criar perfil de usuario' })
  @ApiBody({ schema: { example: { name: 'Caixa', role: 'employee', permissions: { stock: true, audit: false } } } })
  create(@Body() body: Record<string, unknown>) {
    return this.store.createProfile({
      name: String(body.name || ''),
      role: body.role as 'employee' | 'admin',
      permissions: body.permissions as any,
    });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar perfil de usuario' })
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.store.updateProfile(id, {
      name: body.name ? String(body.name) : undefined,
      role: body.role as 'employee' | 'admin' | undefined,
      permissions: body.permissions as any,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir perfil de usuario' })
  remove(@Param('id') id: string) {
    return this.store.deleteProfile(id);
  }
}
