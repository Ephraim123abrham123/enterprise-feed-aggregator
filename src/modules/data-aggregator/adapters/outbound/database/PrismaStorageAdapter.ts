import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { StoragePort } from '../../../ports/outbound/StoragePort';
import { IngestionJob, JobStatus } from '../../../domain/entities/IngestionJob';
import { NormalizedData } from '../../../domain/entities/NormalizedData';

@Injectable()
export class PrismaStorageAdapter implements StoragePort {
  constructor(private readonly prisma: PrismaClient) { }

  public async saveJob(job: IngestionJob): Promise<IngestionJob> {
    const raw = job.toObject();

    const dbJob = await this.prisma.job.upsert({
      where: { id: raw.id },
      update: {
        status: raw.status,
        params: raw.params,
        error: raw.error,
        updatedAt: raw.updatedAt,
      },
      create: {
        id: raw.id,
        source: raw.source,
        status: raw.status,
        params: raw.params,
        error: raw.error,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
    });

    return new IngestionJob({
      id: dbJob.id,
      source: dbJob.source,
      status: dbJob.status as JobStatus,
      params: dbJob.params as Record<string, any>,
      error: dbJob.error,
      createdAt: dbJob.createdAt,
      updatedAt: dbJob.updatedAt,
    });
  }

  public async findJobById(id: string): Promise<IngestionJob | null> {
    const dbJob = await this.prisma.job.findUnique({
      where: { id },
    });

    if (!dbJob) return null;

    return new IngestionJob({
      id: dbJob.id,
      source: dbJob.source,
      status: dbJob.status as JobStatus,
      params: dbJob.params as Record<string, any>,
      error: dbJob.error,
      createdAt: dbJob.createdAt,
      updatedAt: dbJob.updatedAt,
    });
  }

  public async saveNormalizedData(data: NormalizedData[]): Promise<void> {
    const dataToSave = data.map((item) => {
      const obj = item.toObject();
      return {
        id: obj.id,
        jobId: obj.jobId,
        source: obj.source,
        externalId: obj.externalId,
        title: obj.title,
        content: obj.content,
        author: obj.author,
        url: obj.url,
        publishedAt: obj.publishedAt,
        metadata: obj.metadata,
        ingestedAt: obj.ingestedAt,
      };
    });

    await this.prisma.normalizedData.createMany({
      data: dataToSave,
      skipDuplicates: true,
    });
  }

  public async getAggregatedData(source?: string): Promise<any> {
    return this.prisma.normalizedData.groupBy({
      by: ['source', 'author'],
      where: source ? { source } : undefined,
      _count: {
        id: true,
      },
    });
  }
}
export const PrismaStorageAdapterToken = Symbol('PrismaStorageAdapter');
