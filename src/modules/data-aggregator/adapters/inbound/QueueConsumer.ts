import { Injectable, OnModuleInit, OnModuleDestroy, Inject, Logger } from '@nestjs/common';
import { Worker } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { ProcessJobUseCase, ProcessJobUseCaseToken } from '../../ports/inbound/ProcessJobUseCase';

@Injectable()
export class QueueConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueConsumer.name);
  private worker!: Worker;

  constructor(
    private readonly configService: ConfigService,
    @Inject(ProcessJobUseCaseToken)
    private readonly processJobUseCase: ProcessJobUseCase
  ) {}

  public onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    
    this.worker = new Worker(
      'ingestion-queue',
      async (job) => {
        const { jobId, source } = job.data;
        this.logger.log(`Processing async ingestion job: ID=${jobId}, Source=${source}`);
        await this.processJobUseCase.execute(jobId);
      },
      {
        connection: {
          url: redisUrl,
        },
        // Handles 20 queue jobs concurrently
        concurrency: 20,
      }
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`BullMQ job ${job?.id} failed with error: ${err.message}`, err.stack);
    });

    this.worker.on('completed', (job) => {
      this.logger.log(`BullMQ job ${job.id} completed successfully`);
    });
  }

  public async onModuleDestroy() {
    await this.worker.close();
  }
}
export const QueueConsumerToken = Symbol('QueueConsumer');
