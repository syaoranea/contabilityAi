import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    @ApiOperation({ summary: 'Cadastrar novo usuário' })
    register(@Body() dto: RegisterDto, @Req() req: Request) {
        dto.ipAddress = req.ip;
        return this.authService.register(dto);
    }

    @Post('login')
    @ApiOperation({ summary: 'Login com e-mail e senha' })
    login(@Body() dto: LoginDto, @Req() req: Request) {
        return this.authService.login(dto, req.ip || '0.0.0.0');
    }

    @Get('google')
    @UseGuards(AuthGuard('google'))
    @ApiOperation({ summary: 'Iniciar login com Google' })
    googleAuth() { /* Redirects to Google */ }

    @Get('google/callback')
    @UseGuards(AuthGuard('google'))
    @ApiOperation({ summary: 'Callback do Google OAuth' })
    googleCallback(@Req() req: Request) {
        return { user: req.user };
    }

    @Post('2fa/enable')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Habilitar autenticação de dois fatores' })
    enable2FA(@CurrentUser() user: User) {
        return this.authService.enable2FA(user.id);
    }

    @Post('2fa/confirm')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Confirmar código TOTP e ativar 2FA' })
    confirm2FA(@CurrentUser() user: User, @Body() body: { totpCode: string }) {
        return this.authService.confirm2FA(user.id, body.totpCode);
    }
}
