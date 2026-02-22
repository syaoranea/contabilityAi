'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

const loginSchema = z.object({
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface AuthFormProps {
    type: 'login' | 'register';
    onSubmit: (data: LoginFormData) => Promise<void>;
    isLoading?: boolean;
}

export function AuthForm({ type, onSubmit, isLoading }: AuthFormProps) {
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    return (
        <div className="animate-fade-up">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                    {type === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}
                </h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {type === 'login'
                        ? 'Entre com suas credenciais para acessar o painel'
                        : 'Comece a gerenciar seus impostos de forma inteligente'}
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Email Field */}
                <div>
                    <label className="label" htmlFor="email">E-mail</label>
                    <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', opacity: 0.5 }}>
                            <Mail size={18} />
                        </span>
                        <input
                            {...register('email')}
                            id="email"
                            type="email"
                            className="input"
                            placeholder="seu@email.com"
                            style={{ paddingLeft: '2.75rem' }}
                            disabled={isLoading}
                        />
                    </div>
                    {errors.email && <p style={{ color: 'var(--color-danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.email.message}</p>}
                </div>

                {/* Password Field */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                        <label className="label" htmlFor="password" style={{ marginBottom: 0 }}>Senha</label>
                        {type === 'login' && (
                            <Link href="/auth/forgot-password" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', textDecoration: 'none' }}>
                                Esqueceu a senha?
                            </Link>
                        )}
                    </div>
                    <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', opacity: 0.5 }}>
                            <Lock size={18} />
                        </span>
                        <input
                            {...register('password')}
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            className="input"
                            placeholder="••••••••"
                            style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem' }}
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '0.875rem',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                color: 'var(--color-text-muted)',
                                cursor: 'pointer',
                                padding: 0,
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.password && <p style={{ color: 'var(--color-danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.password.message}</p>}
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', height: '2.75rem' }} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : (type === 'login' ? 'Entrar' : 'Criar conta')}
                </button>

                <div style={{ position: 'relative', margin: '1rem 0', textAlign: 'center' }}>
                    <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--color-border)' }}></div>
                    <span style={{ position: 'relative', background: 'var(--color-surface)', padding: '0 0.75rem', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        ou continue com
                    </span>
                </div>

                <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%', display: 'flex', gap: '0.75rem' }}
                    disabled={isLoading}
                >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/smartlock/google.svg" width="18" height="18" alt="Google" />
                    Google
                </button>
            </form>

            <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                {type === 'login' ? (
                    <>
                        Não tem uma conta?{' '}
                        <Link href="/auth/register" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
                            Cadastre-se grátis
                        </Link>
                    </>
                ) : (
                    <>
                        Já tem uma conta?{' '}
                        <Link href="/auth/login" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
                            Faça login
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}
