'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    {
        section: 'Principal',
        links: [
            { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
            { href: '/dashboard/declarations', label: 'Declarações', icon: '📋' },
            { href: '/dashboard/simulator', label: 'Simulador IR', icon: '🧮' },
            { href: '/dashboard/documents', label: 'Documentos', icon: '📂' },
        ],
    },
    {
        section: 'Empresa',
        links: [
            { href: '/dashboard/companies', label: 'Meus CNPJs', icon: '🏢' },
        ],
    },
    {
        section: 'Conta',
        links: [
            { href: '/dashboard/billing', label: 'Assinatura', icon: '💳' },
            { href: '/dashboard/settings', label: 'Configurações', icon: '⚙️' },
        ],
    },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <nav className="sidebar" role="navigation" aria-label="Menu principal">
            <div className="sidebar-logo">
                <div
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                        flexShrink: 0,
                    }}
                >
                    🇧🇷
                </div>
                <span>IR SaaS</span>
            </div>

            <div className="sidebar-nav">
                {navItems.map((section) => (
                    <div key={section.section}>
                        <div className="nav-section">{section.section}</div>
                        {section.links.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`nav-link${isActive ? ' active' : ''}`}
                                    aria-current={isActive ? 'page' : undefined}
                                >
                                    <span>{link.icon}</span>
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* User card */}
            <div
                style={{
                    padding: '0.875rem',
                    borderRadius: '0.75rem',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    marginTop: '1rem',
                }}
            >
                <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Usuário</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    usuario@email.com
                </div>
                <Link
                    href="/auth/login"
                    style={{
                        display: 'block',
                        marginTop: '0.5rem',
                        fontSize: '0.75rem',
                        color: 'var(--color-danger)',
                        textDecoration: 'none',
                    }}
                >
                    Sair
                </Link>
            </div>
        </nav>
    );
}
