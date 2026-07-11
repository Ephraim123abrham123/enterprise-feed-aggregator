import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { QueuePort } from '../../../ports/outbound/QueuePort';
import { IngestionJob } from '../../../domain/entities/IngestionJob';

@Injectable()
export class BullMqQueueAdapter implements QueuePort, OnModuleDestroy {
  private queue: Queue;

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    
    this.queue = new Queue('ingestion-queue', {
      connection: {
        url: redisUrl,
      },
      defaultJobOptions: {
        removeOnComplete: 100, // Keep last 100 completed
        removeOnFail: 1000,     // Keep last 1000 failed
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    });
  }

  public async addJob(job: IngestionJob): Promise<void> {
    const raw = job.toObject();
    // Add job to the queue, use job ID to prevent double enqueuing
    await this.queue.add(
      'sync-job',
      { jobId: raw.id, source: raw.source },
      { jobId: raw.id }
    );
  }

  public async onModuleDestroy() {
    await this.queue.close();
  }
}
export const BullMqQueueAdapterToken = Symbol('BullMqQueueAdapter');
