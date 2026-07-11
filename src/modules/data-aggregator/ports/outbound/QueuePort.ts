import { IngestionJob } from '../../domain/entities/IngestionJob';

export interface QueuePort {
  addJob(job: IngestionJob): Promise<void>;
}
export const QueuePortToken = Symbol('QueuePort');
