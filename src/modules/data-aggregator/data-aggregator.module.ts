import { Module, Provider } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { HttpIngestController } from './adapters/inbound/HttpIngestController';
import { QueueConsumer } from './adapters/inbound/QueueConsumer';
import { PrismaStorageAdapter } from './adapters/outbound/database/PrismaStorageAdapter';
import { BullMqQueueAdapter } from './adapters/outbound/queue/BullMqQueueAdapter';
import { GithubMockClientAdapter } from './adapters/outbound/external/GithubMockClientAdapter';
import { RedditMockClientAdapter } from './adapters/outbound/external/RedditMockClientAdapter';
import { IngestUseCaseToken } from './ports/inbound/IngestUseCase';
import { ProcessJobUseCaseToken } from './ports/inbound/ProcessJobUseCase';
import { StoragePortToken } from './ports/outbound/StoragePort';
import { QueuePortToken } from './ports/outbound/QueuePort';
import { IngestService } from './domain/services/IngestService';
import { ProcessJobService } from './domain/services/ProcessJobService';
import { DataNormalizationService } from './domain/services/DataNormalizationService';

// Custom provider for PrismaClient
const prismaProvider: Provider = {
  provide: PrismaClient,
  useFactory: () => {
    const client = new PrismaClient();
    return client;
  },
};

// Outbound Adapters
const storageProvider: Provider = {
  provide: StoragePortToken,
  useClass: PrismaStorageAdapter,
};

const queueProvider: Provider = {
  provide: QueuePortToken,
  useClass: BullMqQueueAdapter,
};

const githubClientProvider: Provider = {
  provide: 'GithubClient',
  useClass: GithubMockClientAdapter,
};

const redditClientProvider: Provider = {
  provide: 'RedditClient',
  useClass: RedditMockClientAdapter,
};

// Inbound Ports (Services)
const ingestUseCaseProvider: Provider = {
  provide: IngestUseCaseToken,
  useFactory: (storagePort, queuePort) => {
    return new IngestService(storagePort, queuePort);
  },
  inject: [StoragePortToken, QueuePortToken],
};

const processJobUseCaseProvider: Provider = {
  provide: ProcessJobUseCaseToken,
  useFactory: (storagePort, githubClient, redditClient) => {
    const normalizationService = new DataNormalizationService();
    const sourceClients = [githubClient, redditClient];
    return new ProcessJobService(storagePort, sourceClients, normalizationService);
  },
  inject: [StoragePortToken, 'GithubClient', 'RedditClient'],
};

@Module({
  controllers: [HttpIngestController],
  providers: [
    prismaProvider,
    storageProvider,
    queueProvider,
    githubClientProvider,
    redditClientProvider,
    ingestUseCaseProvider,
    processJobUseCaseProvider,
    QueueConsumer,
  ],
  exports: [StoragePortToken],
})
export class DataAggregatorModule {}
