import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Dashboard' };

const stats = [
    { label: 'Declarações', value: '2', icon: '📋', color: '#3b82f6', change: '+1 este ano' },
    { label: 'Documentos', value: '8', icon: '📂', color: '#10b981', change: '3 pendentes' },
    { label: 'Status Atual', value: 'Em Revisão', icon: '🔍', color: '#f59e0b', change: 'IRPF 2024' },
    { label: 'Restituição Est.', value: 'R$ 2.450', icon: '💰', color: '#8b5cf6', change: 'Estimativa' },
];

const recentDeclarations = [
    { id: '1', year: 2024, status: 'IN_REVIEW', statusLabel: 'Em Revisão', updatedAt: '21/02/2026', saldo: -2450 },
    { id: '2', year: 2023, status: 'APPROVED', statusLabel: 'Aprovada', updatedAt: '15/03/2025', saldo: 320 },
    { id: '3', year: 2022, status: 'APPROVED', statusLabel: 'Aprovada', updatedAt: '10/04/2024', saldo: -890 },
];

function statusBadge(status: string, label: string) {
    const map: Record<string, string> = {
        DRAFT: 'badge-draft',
        IN_REVIEW: 'badge-review',
        APPROVED: 'badge-approved',
        PENDING_DOCS: 'badge-pending',
    };
    return <span className={`badge ${map[status] ?? 'badge-draft'}`}>{label}</span>;
}

export default function DashboardPage() {
    return (
        <div className="animate-fade-up" style={{ maxWidth: 1100 }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.625rem', fontWeight: 700 }}>
                    Bom dia, <span className="gradient-text">João</span> 👋
                </h1>
                <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
                    Aqui está um resumo da sua situação fiscal.
                </p>
            </div>

            {/* Alert */}
            <div
                style={{
                    background: 'rgba(245,158,11,0.15)',
                    border: '1px solid rgba(245,158,11,0.3)',
                    borderRadius: '0.75rem',
                    padding: '1rem 1.25rem',
                    marginBottom: '2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                }}
            >
                <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#f59e0b' }}>
                        Prazo se aproximando
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                        Prazo final para entrega do IRPF 2024: <strong>31 de maio de 2025</strong>. Faltam 3 meses.
                    </div>
                </div>
            </div>

            {/* Stat cards */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '1rem',
                    marginBottom: '2rem',
                }}
            >
                {stats.map((stat) => (
                    <div key={stat.label} className="stat-card">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span className="stat-card-label">{stat.label}</span>
                            <span
                                style={{
                                    fontSize: '1.25rem',
                                    width: 40,
                                    height: 40,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '0.5rem',
                                    background: `${stat.color}22`,
                                }}
                            >
                                {stat.icon}
                            </span>
                        </div>
                        <div className="stat-card-value" style={{ color: stat.color }}>
                            {stat.value}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                            {stat.change}
                        </div>
                    </div>
                ))}
            </div>

            {/* Declarations table */}
            <div
                className="glass"
                style={{ padding: '1.5rem', marginBottom: '2rem' }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '1.25rem',
                    }}
                >
                    <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Declarações Recentes</h2>
                    <Link href="/dashboard/declarations" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.4rem 0.875rem' }}>
                        Ver todas
                    </Link>
                </div>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Ano-calendário</th>
                            <th>Status</th>
                            <th>Saldo</th>
                            <th>Última atualização</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentDeclarations.map((d) => (
                            <tr key={d.id}>
                                <td style={{ fontWeight: 600 }}>IRPF {d.year}</td>
                                <td>{statusBadge(d.status, d.statusLabel)}</td>
                                <td>
                                    <span style={{ color: d.saldo < 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                                        {d.saldo < 0
                                            ? `Restituição: R$ ${Math.abs(d.saldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                                            : `A pagar: R$ ${d.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--color-text-muted)' }}>{d.updatedAt}</td>
                                <td>
                                    <Link
                                        href={`/dashboard/declarations/${d.id}`}
                                        style={{ color: 'var(--color-primary)', fontSize: '0.8125rem', textDecoration: 'none' }}
                                    >
                                        Ver →
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Quick actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <Link href="/dashboard/declarations/new" className="btn btn-primary" id="btn-nova-declaracao">
                    ➕ Nova Declaração
                </Link>
                <Link href="/dashboard/simulator" className="btn btn-secondary" id="btn-simulador">
                    🧮 Simular Imposto
                </Link>
                <Link href="/dashboard/documents" className="btn btn-secondary" id="btn-documentos">
                    📂 Enviar Documentos
                </Link>
            </div>
        </div>
    );
}
