import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { SimulatorService, SimuladorInput } from './simulator.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

class SimulateDto implements SimuladorInput {
    @IsNumber() @Min(0) rendimentosBrutos: number;
    @IsNumber() @Min(0) inss: number;
    @IsNumber() @Min(0) irrfRetido: number;
    @IsNumber() @Min(0) dependentes: number;
    @IsNumber() @Min(0) saude: number;
    @IsNumber() @Min(0) educacao: number;
    @IsNumber() @Min(0) previdenciaPrivada: number;
    @IsNumber() @Min(0) pensaoAlimenticia: number;
    @IsNumber() @Min(0) outrasDeducoes: number;
}

@ApiTags('simulator')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('simulator')
export class SimulatorController {
    constructor(private readonly simulatorService: SimulatorService) { }

    @Post('irpf')
    @ApiOperation({ summary: 'Simular IRPF — simplificado vs completo com recomendação' })
    simulate(@Body() dto: SimulateDto) {
        return this.simulatorService.calcular(dto);
    }
}
