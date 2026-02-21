import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DeclarationStatus, UserRole } from '@prisma/client';

@Injectable()
export class DeclarationsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(userId: string, role: UserRole) {
        if (role === UserRole.ACCOUNTANT || role === UserRole.ADMIN) {
            return this.prisma.irpfDeclaration.findMany({
                where: { assignedAccountantId: userId },
                include: { client: { select: { name: true, email: true } }, pfProfile: true },
                orderBy: { updatedAt: 'desc' },
            });
        }
        return this.prisma.irpfDeclaration.findMany({
            where: { clientId: userId },
            include: { assignedAccountant: { select: { name: true, email: true } } },
            orderBy: { fiscalYear: 'desc' },
        });
    }

    async findOne(id: string, userId: string, role: UserRole) {
        const declaration = await this.prisma.irpfDeclaration.findUnique({
            where: { id },
            include: {
                incomes: true,
                deductions: true,
                documents: true,
                client: { select: { name: true, email: true } },
                assignedAccountant: { select: { name: true, email: true } },
            },
        });

        if (!declaration) throw new NotFoundException('Declaração não encontrada');

        const isOwner = declaration.clientId === userId;
        const isAccountant =
            (role === UserRole.ACCOUNTANT || role === UserRole.ADMIN) &&
            declaration.assignedAccountantId === userId;

        if (!isOwner && !isAccountant) throw new ForbiddenException('Acesso negado');

        return declaration;
    }

    async create(clientId: string, fiscalYear: number) {
        const pfProfile = await this.prisma.pfProfile.findUniqueOrThrow({ where: { userId: clientId } });

        return this.prisma.irpfDeclaration.create({
            data: {
                pfProfileId: pfProfile.id,
                clientId,
                fiscalYear,
                status: DeclarationStatus.DRAFT,
            },
        });
    }

    async submit(id: string, clientId: string) {
        const decl = await this.prisma.irpfDeclaration.findUniqueOrThrow({ where: { id } });
        if (decl.clientId !== clientId) throw new ForbiddenException();

        return this.prisma.irpfDeclaration.update({
            where: { id },
            data: { status: DeclarationStatus.IN_REVIEW, submittedAt: new Date() },
        });
    }

    async approve(id: string, accountantId: string) {
        return this.prisma.irpfDeclaration.update({
            where: { id },
            data: {
                status: DeclarationStatus.APPROVED,
                approvedAt: new Date(),
                assignedAccountantId: accountantId,
            },
        });
    }
}
