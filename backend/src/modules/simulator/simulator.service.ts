import { Injectable } from '@nestjs/common';

// ─── Tabela Progressiva IRPF 2025 ───────────────────────────────────────────
const TABELA_IRPF_2025 = [
    { limite: 2259.20, aliquota: 0, deducao: 0 },
    { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
    { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
    { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
    { limite: Infinity, aliquota: 0.275, deducao: 896.00 },
];

// Limite mensal para desconto simplificado (20% da renda até este teto)
const DEDUCAO_SIMPLIFICADA_TETO = 16_754.34;
const DEDUCAO_SIMPLIFICADA_PERCENTUAL = 0.20;

// Deduções por dependente (anual)
const DEDUCAO_DEPENDENTE_MENSAL = 189.59;
const DEDUCAO_DEPENDENTE_ANUAL = DEDUCAO_DEPENDENTE_MENSAL * 12;

// Teto anual de dedução de educação
const TETO_EDUCACAO_ANUAL = 3_561.50;

export interface SimuladorInput {
    rendimentosBrutos: number;       // Total anual
    inss: number;                    // Contribuição previdência oficial anual
    irrfRetido: number;              // IR retido na fonte (anual)
    dependentes: number;             // Quantidade
    saude: number;                   // Despesas de saúde anuais (sem teto)
    educacao: number;                // Despesas educação anuais (com teto)
    previdenciaPrivada: number;      // PGBL (até 12% da renda)
    pensaoAlimenticia: number;       // Judicial (integral)
    outrasDeducoes: number;
}

export interface SimuladorOutput {
    // Modelo Completo
    completo: {
        baseDeCalculo: number;
        deducaoTotal: number;
        irDevido: number;
        aliquotaEfetiva: number;
        saldo: number; // + imposto a pagar | - restituição
    };
    // Modelo Simplificado
    simplificado: {
        baseDeCalculo: number;
        deducaoPadrao: number;
        irDevido: number;
        aliquotaEfetiva: number;
        saldo: number;
    };
    // Recomendação automática
    recomendacao: 'COMPLETO' | 'SIMPLIFICADO';
    diferencaEmReais: number; // economia com o modelo recomendado
}

@Injectable()
export class SimulatorService {
    calcular(input: SimuladorInput): SimuladorOutput {
        // ── Modelo Completo ──────────────────────────────────────────────────────
        const deducaoCompleto =
            input.inss +
            input.dependentes * DEDUCAO_DEPENDENTE_ANUAL +
            Math.min(input.educacao, TETO_EDUCACAO_ANUAL) +
            input.saude +
            Math.min(input.previdenciaPrivada, input.rendimentosBrutos * 0.12) +
            input.pensaoAlimenticia +
            input.outrasDeducoes;

        const baseCompleto = Math.max(0, input.rendimentosBrutos - deducaoCompleto);
        const irDevidoCompleto = this.calcularIRProgressivo(baseCompleto);
        const saldoCompleto = irDevidoCompleto - input.irrfRetido;

        // ── Modelo Simplificado ──────────────────────────────────────────────────
        const deducaoPadrao = Math.min(
            input.rendimentosBrutos * DEDUCAO_SIMPLIFICADA_PERCENTUAL,
            DEDUCAO_SIMPLIFICADA_TETO,
        );
        const baseSimplificado = Math.max(0, input.rendimentosBrutos - deducaoPadrao - input.inss);
        const irDevidoSimplificado = this.calcularIRProgressivo(baseSimplificado);
        const saldoSimplificado = irDevidoSimplificado - input.irrfRetido;

        // ── Recomendação ─────────────────────────────────────────────────────────
        const recomendacao: 'COMPLETO' | 'SIMPLIFICADO' =
            saldoCompleto <= saldoSimplificado ? 'COMPLETO' : 'SIMPLIFICADO';

        const diferencaEmReais = Math.abs(saldoSimplificado - saldoCompleto);

        return {
            completo: {
                baseDeCalculo: this.round(baseCompleto),
                deducaoTotal: this.round(deducaoCompleto),
                irDevido: this.round(Math.max(0, irDevidoCompleto)),
                aliquotaEfetiva: this.round((Math.max(0, irDevidoCompleto) / input.rendimentosBrutos) * 100),
                saldo: this.round(saldoCompleto),
            },
            simplificado: {
                baseDeCalculo: this.round(baseSimplificado),
                deducaoPadrao: this.round(deducaoPadrao),
                irDevido: this.round(Math.max(0, irDevidoSimplificado)),
                aliquotaEfetiva: this.round((Math.max(0, irDevidoSimplificado) / input.rendimentosBrutos) * 100),
                saldo: this.round(saldoSimplificado),
            },
            recomendacao,
            diferencaEmReais: this.round(diferencaEmReais),
        };
    }

    private calcularIRProgressivo(base: number): number {
        const faixa = TABELA_IRPF_2025.find((f) => base <= f.limite);
        if (!faixa) return 0;
        return base * faixa.aliquota - faixa.deducao;
    }

    private round(n: number): number {
        return Math.round(n * 100) / 100;
    }
}
