import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Login' };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(ellipse at top, #1a2a4a 0%, #0a0e1a 60%)',
                padding: '1rem',
            }}
        >
            {children}
        </div>
    );
}
