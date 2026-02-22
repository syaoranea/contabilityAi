import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
    ) { }

    async register(dto: RegisterDto) {
        // Check tenant exists
        const tenant = await this.prisma.tenant.findUnique({ where: { slug: dto.tenantSlug } });
        if (!tenant) throw new BadRequestException('Tenant não encontrado');

        // Check email unique within tenant
        const existing = await this.prisma.user.findUnique({
            where: { tenantId_email: { tenantId: tenant.id, email: dto.email } },
        });
        if (existing) throw new ConflictException('E-mail já cadastrado');

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const user = await this.prisma.user.create({
            data: {
                tenantId: tenant.id,
                email: dto.email,
                passwordHash,
                name: dto.name,
                role: 'CLIENT_PF',
            },
        });

        // LGPD consent
        await this.prisma.lgpdConsent.create({
            data: {
                userId: user.id,
                version: '1.0',
                accepted: true,
                ipAddress: dto.ipAddress || '0.0.0.0',
            },
        });

        const tokens = await this.generateTokens(user);
        return { user: this.sanitizeUser(user), ...tokens };
    }

    async login(dto: LoginDto, ipAddress: string) {
        const user = await this.prisma.user.findFirst({
            where: { email: dto.email, isActive: true },
            include: { tenant: true },
        });

        if (!user || !user.passwordHash) {
            throw new UnauthorizedException('Credenciais inválidas');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) throw new UnauthorizedException('Credenciais inválidas');

        // 2FA check
        if (user.twoFactorEnabled) {
            if (!dto.totpCode) {
                return { requires2FA: true, userId: user.id };
            }
            const isValidTotp = authenticator.verify({
                token: dto.totpCode,
                secret: user.twoFactorSecret!,
            });
            if (!isValidTotp) throw new UnauthorizedException('Código 2FA inválido');
        }

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        // Audit log
        await this.prisma.auditLog.create({
            data: {
                tenantId: user.tenantId,
                userId: user.id,
                action: 'USER_LOGIN',
                ipAddress,
            },
        });

        const tokens = await this.generateTokens(user);
        return { user: this.sanitizeUser(user), ...tokens };
    }

    async enable2FA(userId: string) {
        const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
        const secret = authenticator.generateSecret();
        const otpAuthUrl = authenticator.keyuri(user.email, 'IR SaaS', secret);
        const qrCodeDataUrl = await qrcode.toDataURL(otpAuthUrl);

        await this.prisma.user.update({
            where: { id: userId },
            data: { twoFactorSecret: secret },
        });

        return { qrCodeDataUrl, secret };
    }

    async confirm2FA(userId: string, totpCode: string) {
        const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
        if (!user.twoFactorSecret) throw new BadRequestException('2FA não iniciado');

        const isValid = authenticator.verify({ token: totpCode, secret: user.twoFactorSecret });
        if (!isValid) throw new UnauthorizedException('Código TOTP inválido');

        const backupCodes = Array.from({ length: 8 }, () =>
            Math.random().toString(36).slice(2, 10).toUpperCase(),
        );

        await this.prisma.user.update({
            where: { id: userId },
            data: { twoFactorEnabled: true, twoFactorBackupCodes: backupCodes },
        });

        return { backupCodes };
    }

    private async generateTokens(user: User) {
        const payload = { sub: user.id, email: user.email, role: user.role, tenantId: user.tenantId };

        const accessToken = this.jwtService.sign(payload, {
            secret: this.config.get('JWT_ACCESS_SECRET'),
            expiresIn: this.config.get('JWT_ACCESS_EXPIRES', '15m') as any,
        });

        const refreshToken = this.jwtService.sign(payload, {
            secret: this.config.get('JWT_REFRESH_SECRET'),
            expiresIn: this.config.get('JWT_REFRESH_EXPIRES', '7d') as any,
        });

        return { accessToken, refreshToken };
    }

    private sanitizeUser(user: User) {
        const { passwordHash, twoFactorSecret, twoFactorBackupCodes, ...safe } = user;
        return safe;
    }
}
