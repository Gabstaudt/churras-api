import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StoreService } from './store.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly store: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios' })
  list() {
    return this.store.listUsers();
  }

  @Post()
  @ApiOperation({ summary: 'Criar usuario' })
  @ApiBody({ schema: { example: { name: 'Carlos', code: 'carlos', password: '123456', profileId: 'profile-id', position: 'Atendente', baseSalary: 1800 } } })
  create(@Body() body: Record<string, unknown>) {
    return this.store.createUser({
      name: String(body.name || ''),
      code: String(body.code || ''),
      password: String(body.password || ''),
      profileId: String(body.profileId || ''),
      position: String(body.position || ''),
      status: (body.status as 'active' | 'inactive') || 'active',
      baseSalary: Number(body.baseSalary || 0),
      createdBy: body.createdBy ? String(body.createdBy) : undefined,
    });
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualizar status do usuario' })
  updateStatus(@Param('id') id: string, @Body() body: { status: 'active' | 'inactive' }) {
    return this.store.updateUserStatus(id, body.status);
  }

  @Patch(':id/profile')
  @ApiOperation({ summary: 'Atribuir perfil ao usuario' })
  updateProfile(@Param('id') id: string, @Body() body: { profileId: string }) {
    return this.store.applyProfileToUser(id, body.profileId);
  }
}
