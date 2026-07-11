import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import { IngestUseCase, IngestUseCaseToken } from '../../ports/inbound/IngestUseCase';
import { StoragePort, StoragePortToken } from '../../ports/outbound/StoragePort';
import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateSyncDto {
  @IsString()
  @IsNotEmpty()
  source!: string;

  @IsObject()
  @IsOptional()
  params?: Record<string, any>;
}

@Controller('v1/sync')
export class HttpIngestController {
  constructor(
    @Inject(IngestUseCaseToken)
    private readonly ingestUseCase: IngestUseCase,
    @Inject(StoragePortToken)
    private readonly storagePort: StoragePort
  ) { }

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  public async sync(@Body() dto: CreateSyncDto) {
    const job = await this.ingestUseCase.execute({
      source: dto.source,
      params: dto.params || {},
    });

    return {
      jobId: job.id,
      source: job.source,
      status: job.status,
      createdAt: job.createdAt,
    };
  }

  @Get(':id')
  public async getStatus(@Param('id') id: string) {
    const job = await this.storagePort.findJobById(id);
    if (!job) {
      return { status: 'NOT_FOUND' };
    }
    return {
      jobId: job.id,
      source: job.source,
      status: job.status,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    };
  }

  @Get('analytics/metrics')
  public async getMetrics() {
    const metrics = await this.storagePort.getAggregatedData();
    return {
      timestamp: new Date(),
      metrics,
    };
  }
}
