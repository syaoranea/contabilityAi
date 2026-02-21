import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { User, UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DeclarationsService } from './declarations.service';

@ApiTags('declarations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('declarations')
export class DeclarationsController {
    constructor(private readonly declarationsService: DeclarationsService) { }

    @Get()
    @ApiOperation({ summary: 'Listar declarações do usuário ou carteira do contador' })
    findAll(@CurrentUser() user: User) {
        return this.declarationsService.findAll(user.id, user.role);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Detalhe de uma declaração' })
    findOne(@Param('id') id: string, @CurrentUser() user: User) {
        return this.declarationsService.findOne(id, user.id, user.role);
    }

    @Post()
    @ApiOperation({ summary: 'Criar nova declaração IRPF' })
    create(@CurrentUser() user: User, @Body() body: { fiscalYear: number }) {
        return this.declarationsService.create(user.id, body.fiscalYear);
    }

    @Post(':id/submit')
    @ApiOperation({ summary: 'Enviar declaração para revisão do contador' })
    submit(@Param('id') id: string, @CurrentUser() user: User) {
        return this.declarationsService.submit(id, user.id);
    }

    @Post(':id/approve')
    @Roles(UserRole.ACCOUNTANT, UserRole.ADMIN)
    @ApiOperation({ summary: 'Contador aprova a declaração' })
    approve(@Param('id') id: string, @CurrentUser() user: User) {
        return this.declarationsService.approve(id, user.id);
    }
}
