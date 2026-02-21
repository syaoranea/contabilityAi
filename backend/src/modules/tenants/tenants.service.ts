import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantsService {
    constructor(private readonly prisma: PrismaService) { }

    findBySlug(slug: string) {
        return this.prisma.tenant.findUnique({ where: { slug } });
    }

    findAll() {
        return this.prisma.tenant.findMany({ include: { _count: { select: { users: true } } } });
    }
}
