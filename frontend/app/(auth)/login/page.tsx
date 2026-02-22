'use client';

import { useState } from 'react';
import { AuthForm } from '@/components/auth/AuthForm';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    async function handleLogin(data: any) {
        setIsLoading(true);
        setError(null);
        try {
            // Mock login for now
            console.log('Login attempt:', data);
            await new Promise((resolve) => setTimeout(resolve, 1500));

            // Simulating a successful login
            router.push('/dashboard');
        } catch (err) {
            setError('Credenciais inválidas. Verifique seu e-mail e senha.');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="auth-card" style={{ padding: '2.5rem' }}>
            {/* Branding / Logo */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div
                    style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 32,
                        margin: '0 auto 1.25rem',
                        boxShadow: '0 8px 16px rgba(59, 130, 246, 0.25)',
                    }}
                >
                    🇧🇷
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>IR</span>
                    <span className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>SaaS</span>
                </div>
            </div>

            {error && (
                <div
                    style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '0.75rem',
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: '#ef4444',
                        fontSize: '0.8125rem',
                        marginBottom: '1.5rem',
                        textAlign: 'center'
                    }}
                >
                    {error}
                </div>
            )}

            <AuthForm type="login" onSubmit={handleLogin} isLoading={isLoading} />
        </div>
    );
}
