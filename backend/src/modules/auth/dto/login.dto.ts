import { IsEmail, IsString, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'joao@email.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Senha@123' })
    @IsString()
    password: string;

    @ApiProperty({ example: '123456', required: false, description: 'Código TOTP se 2FA ativo' })
    @IsOptional()
    @IsString()
    @Length(6, 6)
    totpCode?: string;
}
