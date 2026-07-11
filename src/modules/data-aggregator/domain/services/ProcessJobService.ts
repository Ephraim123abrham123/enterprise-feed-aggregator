import { ProcessJobUseCase } from '../../ports/inbound/ProcessJobUseCase';
import { StoragePort } from '../../ports/outbound/StoragePort';
import { SourceClientPort } from '../../ports/outbound/SourceClientPort';
import { DataNormalizationService } from './DataNormalizationService';

export class ProcessJobService implements ProcessJobUseCase {
  constructor(
    private readonly storagePort: StoragePort,
    private readonly sourceClients: SourceClientPort[],
    private readonly normalizationService: DataNormalizationService
  ) {}

  public async execute(jobId: string): Promise<void> {
    let job = await this.storagePort.findJobById(jobId);
    if (!job) {
      throw new Error(`Job with ID ${jobId} not found`);
    }

    // Step 1: Transition status to PROCESSING
    job = job.markAsProcessing();
    await this.storagePort.saveJob(job);

    try {
      // Step 2: Find appropriate client adapter
      const client = this.sourceClients.find((c) => c.supports(job!.source));
      if (!client) {
        throw new Error(`No source client client adapter found supporting: ${job.source}`);
      }

      // Step 3: Fetch raw feed items
      const rawData = await client.fetch(job.params);

      // Step 4: Normalize data
      const normalizedList = this.normalizationService.normalize(
        job.id,
        job.source,
        rawData
      );

      // Step 5: Save data & mark completed
      if (normalizedList.length > 0) {
        await this.storagePort.saveNormalizedData(normalizedList);
      }

      job = job.markAsCompleted();
      await this.storagePort.saveJob(job);
    } catch (err: any) {
      const errorMessage = err?.message || 'Unknown ingestion pipeline error';
      job = job.markAsFailed(errorMessage);
      await this.storagePort.saveJob(job);
    }
  }
}
