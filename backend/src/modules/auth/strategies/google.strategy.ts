import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(
        private readonly config: ConfigService,
        private readonly prisma: PrismaService,
    ) {
        super({
            clientID: config.get<string>('GOOGLE_CLIENT_ID')!,
            clientSecret: config.get<string>('GOOGLE_CLIENT_SECRET')!,
            callbackURL: config.get<string>('GOOGLE_CALLBACK_URL'),
            scope: ['email', 'profile'],
            passReqToCallback: false,
        });
    }

    async validate(
        _accessToken: string,
        _refreshToken: string,
        profile: Profile,
        done: VerifyCallback,
    ): Promise<void> {
        const { id, emails, displayName } = profile;
        const email = emails?.[0]?.value;

        if (!email) return done(new Error('Nenhum e-mail no perfil Google'), undefined);

        // Find or create user (default tenant = 'public')
        const tenant = await this.prisma.tenant.findFirst({ where: { slug: 'public' } });
        if (!tenant) return done(new Error('Tenant padrão não encontrado'), undefined);

        let user = await this.prisma.user.findFirst({ where: { googleId: id } });

        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    tenantId: tenant.id,
                    email,
                    googleId: id,
                    name: displayName,
                    role: 'CLIENT_PF',
                },
            });
        }

        done(null, user);
    }
}
