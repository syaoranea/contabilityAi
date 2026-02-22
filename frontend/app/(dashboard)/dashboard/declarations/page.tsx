import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Declarações' };

const declarations = [
    { id: '1', year: 2024, status: 'IN_REVIEW', label: 'Em Revisão', updatedAt: '21/02/2026', saldo: -2450.00 },
    { id: '2', year: 2023, status: 'APPROVED', label: 'Aprovada', updatedAt: '15/03/2025', saldo: 320.00 },
    { id: '3', year: 2022, status: 'APPROVED', label: 'Aprovada', updatedAt: '10/04/2024', saldo: -890.50 },
    { id: '4', year: 2021, status: 'DRAFT', label: 'Rascunho', updatedAt: '01/01/2024', saldo: 0 },
];

const statusBadgeClass: Record<string, string> = {
    DRAFT: 'badge-draft',
    IN_REVIEW: 'badge-review',
    APPROVED: 'badge-approved',
    PENDING_DOCS: 'badge-pending',
};

function formatBRL(n: number) {
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function DeclarationsPage() {
    return (
        <div className="animate-fade-up" style={{ maxWidth: 900 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>📋 Minhas Declarações</h1>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
                        Histórico de todas as suas declarações de Imposto de Renda.
                    </p>
                </div>
                <Link href="/dashboard/declarations/new" className="btn btn-primary" id="btn-nova-declaracao">
                    ➕ Nova Declaração
                </Link>
            </div>

            <div className="glass" style={{ padding: '0' }}>
                <table className="table" style={{ margin: 0 }}>
                    <thead>
                        <tr>
                            <th>Declaração</th>
                            <th>Status</th>
                            <th>Saldo</th>
                            <th>Última atualização</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {declarations.map((d) => (
                            <tr key={d.id}>
                                <td>
                                    <div style={{ fontWeight: 600 }}>IRPF {d.year}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Ano-calendário {d.year}</div>
                                </td>
                                <td>
                                    <span className={`badge ${statusBadgeClass[d.status] ?? 'badge-draft'}`}>{d.label}</span>
                                </td>
                                <td>
                                    {d.saldo !== 0 && (
                                        <span style={{ color: d.saldo < 0 ? '#10b981' : '#ef4444', fontWeight: 600, fontSize: '0.875rem' }}>
                                            {d.saldo < 0 ? `↩ ${formatBRL(Math.abs(d.saldo))}` : `↗ ${formatBRL(d.saldo)}`}
                                        </span>
                                    )}
                                    {d.saldo === 0 && <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>—</span>}
                                </td>
                                <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{d.updatedAt}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <Link
                                            href={`/dashboard/declarations/${d.id}`}
                                            style={{ color: 'var(--color-primary)', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: 500 }}
                                        >
                                            Ver
                                        </Link>
                                        {d.status === 'DRAFT' && (
                                            <Link
                                                href={`/dashboard/declarations/${d.id}/edit`}
                                                style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', textDecoration: 'none' }}
                                            >
                                                Editar
                                            </Link>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
