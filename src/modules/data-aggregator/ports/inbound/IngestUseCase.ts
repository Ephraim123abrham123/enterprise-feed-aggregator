import { IngestionJob } from '../../domain/entities/IngestionJob';

export interface IngestRequest {
  source: string;
  params: Record<string, any>;
}

export interface IngestUseCase {
  execute(request: IngestRequest): Promise<IngestionJob>;
}
export const IngestUseCaseToken = Symbol('IngestUseCase');
