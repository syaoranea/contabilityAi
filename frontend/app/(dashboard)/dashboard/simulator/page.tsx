'use client';

import { useState } from 'react';

interface SimuladorState {
    rendimentosBrutos: string;
    inss: string;
    irrfRetido: string;
    dependentes: string;
    saude: string;
    educacao: string;
    previdenciaPrivada: string;
    pensaoAlimenticia: string;
    outrasDeducoes: string;
}

interface SimuladorResult {
    completo: {
        baseDeCalculo: number;
        deducaoTotal: number;
        irDevido: number;
        aliquotaEfetiva: number;
        saldo: number;
    };
    simplificado: {
        baseDeCalculo: number;
        deducaoPadrao: number;
        irDevido: number;
        aliquotaEfetiva: number;
        saldo: number;
    };
    recomendacao: 'COMPLETO' | 'SIMPLIFICADO';
    diferencaEmReais: number;
}

const INITIAL: SimuladorState = {
    rendimentosBrutos: '',
    inss: '',
    irrfRetido: '',
    dependentes: '0',
    saude: '',
    educacao: '',
    previdenciaPrivada: '',
    pensaoAlimenticia: '',
    outrasDeducoes: '',
};

function formatBRL(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function parseBRL(v: string): number {
    return parseFloat(v.replace(',', '.')) || 0;
}

// Client-side simulation (mirrors backend logic)
const TABELA = [
    { limite: 2259.20, aliquota: 0, deducao: 0 },
    { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
    { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
    { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
    { limite: Infinity, aliquota: 0.275, deducao: 896.00 },
];

function calcIR(base: number) {
    const f = TABELA.find((r) => base <= r.limite)!;
    return Math.max(0, base * f.aliquota - f.deducao);
}

function simular(s: SimuladorState): SimuladorResult {
    const rb = parseBRL(s.rendimentosBrutos);
    const inss = parseBRL(s.inss);
    const irrf = parseBRL(s.irrfRetido);
    const dep = parseInt(s.dependentes) || 0;
    const saude = parseBRL(s.saude);
    const edu = Math.min(parseBRL(s.educacao), 3561.50);
    const prev = Math.min(parseBRL(s.previdenciaPrivada), rb * 0.12);
    const pen = parseBRL(s.pensaoAlimenticia);
    const out = parseBRL(s.outrasDeducoes);

    const deducaoCompleto = inss + dep * 2274.08 + edu + saude + prev + pen + out;
    const baseCompleto = Math.max(0, rb - deducaoCompleto);
    const irCompleto = calcIR(baseCompleto);

    const deducaoPadrao = Math.min(rb * 0.2, 16754.34);
    const baseSimplificado = Math.max(0, rb - deducaoPadrao - inss);
    const irSimplificado = calcIR(baseSimplificado);

    const saldoCompleto = irCompleto - irrf;
    const saldoSimplificado = irSimplificado - irrf;
    const recomendacao = saldoCompleto <= saldoSimplificado ? 'COMPLETO' : 'SIMPLIFICADO';

    return {
        completo: {
            baseDeCalculo: baseCompleto,
            deducaoTotal: deducaoCompleto,
            irDevido: irCompleto,
            aliquotaEfetiva: rb > 0 ? (irCompleto / rb) * 100 : 0,
            saldo: saldoCompleto,
        },
        simplificado: {
            baseDeCalculo: baseSimplificado,
            deducaoPadrao,
            irDevido: irSimplificado,
            aliquotaEfetiva: rb > 0 ? (irSimplificado / rb) * 100 : 0,
            saldo: saldoSimplificado,
        },
        recomendacao,
        diferencaEmReais: Math.abs(saldoSimplificado - saldoCompleto),
    };
}

function Field({
    label,
    name,
    value,
    onChange,
    type = 'text',
    placeholder,
}: {
    label: string;
    name: keyof SimuladorState;
    value: string;
    onChange: (name: keyof SimuladorState, val: string) => void;
    type?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="label" htmlFor={name}>{label}</label>
            <input
                id={name}
                className="input"
                type={type}
                value={value}
                onChange={(e) => onChange(name, e.target.value)}
                placeholder={placeholder ?? 'R$ 0,00'}
            />
        </div>
    );
}

export default function SimulatorPage() {
    const [form, setForm] = useState<SimuladorState>(INITIAL);
    const [result, setResult] = useState<SimuladorResult | null>(null);

    function handleChange(name: keyof SimuladorState, val: string) {
        setForm((prev) => ({ ...prev, [name]: val }));
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setResult(simular(form));
    }

    const saldoDisplay = (saldo: number) =>
        saldo < 0
            ? { label: '🎉 Restituição', value: formatBRL(Math.abs(saldo)), color: '#10b981' }
            : { label: '⚠️ Imposto a Pagar', value: formatBRL(saldo), color: '#ef4444' };

    return (
        <div className="animate-fade-up" style={{ maxWidth: 860 }}>
            <div style={{ marginBottom: '1.75rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>🧮 Simulador de IRPF 2025</h1>
                <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
                    Simule seu imposto pela tabela progressiva oficial — simplificado vs completo.
                </p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '1.25rem' }}>
                        📊 Rendimentos Tributáveis
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <Field label="Rend. brutos anuais" name="rendimentosBrutos" value={form.rendimentosBrutos} onChange={handleChange} />
                        <Field label="INSS retido (anual)" name="inss" value={form.inss} onChange={handleChange} />
                        <Field label="IRRF retido na fonte" name="irrfRetido" value={form.irrfRetido} onChange={handleChange} />
                    </div>
                </div>

                <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '1.25rem' }}>
                        🔻 Deduções (Modelo Completo)
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div>
                            <label className="label" htmlFor="dependentes">Nº de dependentes</label>
                            <input id="dependentes" className="input" type="number" min="0" value={form.dependentes} onChange={(e) => handleChange('dependentes', e.target.value)} />
                        </div>
                        <Field label="Despesas de saúde" name="saude" value={form.saude} onChange={handleChange} />
                        <Field label="Despesas de educação (teto R$ 3.561,50)" name="educacao" value={form.educacao} onChange={handleChange} />
                        <Field label="Previdência privada PGBL (até 12% renda)" name="previdenciaPrivada" value={form.previdenciaPrivada} onChange={handleChange} />
                        <Field label="Pensão alimentícia (judicial)" name="pensaoAlimenticia" value={form.pensaoAlimenticia} onChange={handleChange} />
                        <Field label="Outras deduções" name="outrasDeducoes" value={form.outrasDeducoes} onChange={handleChange} />
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" id="btn-calcular" style={{ width: '100%', padding: '0.875rem' }}>
                    Calcular Imposto
                </button>
            </form>

            {result && (
                <div className="animate-fade-up" style={{ marginTop: '2rem' }}>
                    {/* Recomendação */}
                    <div
                        style={{
                            background: result.recomendacao === 'COMPLETO' ? 'rgba(59,130,246,0.12)' : 'rgba(16,185,129,0.12)',
                            border: `1px solid ${result.recomendacao === 'COMPLETO' ? 'rgba(59,130,246,0.3)' : 'rgba(16,185,129,0.3)'}`,
                            borderRadius: '0.75rem',
                            padding: '1.25rem 1.5rem',
                            marginBottom: '1.5rem',
                        }}
                    >
                        <div style={{ fontWeight: 700, fontSize: '1.0625rem', marginBottom: '0.25rem' }}>
                            ✅ Recomendação: Modelo {result.recomendacao === 'COMPLETO' ? 'Completo' : 'Simplificado'}
                        </div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                            Você economiza <strong style={{ color: '#10b981' }}>{formatBRL(result.diferencaEmReais)}</strong> comparado ao outro modelo.
                        </div>
                    </div>

                    {/* Results grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        {/* Completo */}
                        <div className="glass" style={{ padding: '1.5rem' }}>
                            <div style={{ fontWeight: 700, marginBottom: '1rem', color: '#3b82f6' }}>📋 Modelo Completo</div>
                            {[
                                ['Base de cálculo', formatBRL(result.completo.baseDeCalculo)],
                                ['Total deduções', formatBRL(result.completo.deducaoTotal)],
                                ['IR devido', formatBRL(result.completo.irDevido)],
                                ['Alíquota efetiva', `${result.completo.aliquotaEfetiva.toFixed(2)}%`],
                            ].map(([label, value]) => (
                                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.875rem' }}>
                                    <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                                    <span style={{ fontWeight: 500 }}>{value}</span>
                                </div>
                            ))}
                            <div style={{ marginTop: '1rem', padding: '0.875rem', borderRadius: '0.5rem', background: saldoDisplay(result.completo.saldo).color + '22' }}>
                                <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{saldoDisplay(result.completo.saldo).label}</div>
                                <div style={{ fontSize: '1.375rem', fontWeight: 700, color: saldoDisplay(result.completo.saldo).color }}>
                                    {saldoDisplay(result.completo.saldo).value}
                                </div>
                            </div>
                        </div>

                        {/* Simplificado */}
                        <div className="glass" style={{ padding: '1.5rem' }}>
                            <div style={{ fontWeight: 700, marginBottom: '1rem', color: '#10b981' }}>📋 Modelo Simplificado</div>
                            {[
                                ['Base de cálculo', formatBRL(result.simplificado.baseDeCalculo)],
                                ['Desconto padrão (20%)', formatBRL(result.simplificado.deducaoPadrao)],
                                ['IR devido', formatBRL(result.simplificado.irDevido)],
                                ['Alíquota efetiva', `${result.simplificado.aliquotaEfetiva.toFixed(2)}%`],
                            ].map(([label, value]) => (
                                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.875rem' }}>
                                    <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                                    <span style={{ fontWeight: 500 }}>{value}</span>
                                </div>
                            ))}
                            <div style={{ marginTop: '1rem', padding: '0.875rem', borderRadius: '0.5rem', background: saldoDisplay(result.simplificado.saldo).color + '22' }}>
                                <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{saldoDisplay(result.simplificado.saldo).label}</div>
                                <div style={{ fontSize: '1.375rem', fontWeight: 700, color: saldoDisplay(result.simplificado.saldo).color }}>
                                    {saldoDisplay(result.simplificado.saldo).value}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
