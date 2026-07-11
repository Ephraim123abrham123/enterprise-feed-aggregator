import { randomUUID } from 'crypto';
import { IngestionJob } from '../entities/IngestionJob';
import { IngestRequest, IngestUseCase } from '../../ports/inbound/IngestUseCase';
import { StoragePort } from '../../ports/outbound/StoragePort';
import { QueuePort } from '../../ports/outbound/QueuePort';

export class IngestService implements IngestUseCase {
  constructor(
    private readonly storagePort: StoragePort,
    private readonly queuePort: QueuePort
  ) {}

  public async execute(request: IngestRequest): Promise<IngestionJob> {
    const job = new IngestionJob({
      id: randomUUID(),
      source: request.source,
      status: 'PENDING',
      params: request.params || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Save to PostgreSQL database
    const savedJob = await this.storagePort.saveJob(job);

    // Queue in BullMQ
    await this.queuePort.addJob(savedJob);

    return savedJob;
  }
}
