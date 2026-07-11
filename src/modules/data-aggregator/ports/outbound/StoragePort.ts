import { IngestionJob } from '../../domain/entities/IngestionJob';
import { NormalizedData } from '../../domain/entities/NormalizedData';

export interface StoragePort {
  saveJob(job: IngestionJob): Promise<IngestionJob>;
  findJobById(id: string): Promise<IngestionJob | null>;
  saveNormalizedData(data: NormalizedData[]): Promise<void>;
  getAggregatedData(source?: string): Promise<any>;
}
export const StoragePortToken = Symbol('StoragePort');
