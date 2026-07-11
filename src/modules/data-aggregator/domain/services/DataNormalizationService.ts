import { randomUUID } from 'crypto';
import { NormalizedData } from '../entities/NormalizedData';

export class DataNormalizationService {
  public normalize(jobId: string, source: string, rawItems: any[]): NormalizedData[] {
    return rawItems.map((item) => {
      if (source.toLowerCase() === 'github') {
        return this.normalizeGithub(jobId, item);
      } else if (source.toLowerCase() === 'reddit') {
        return this.normalizeReddit(jobId, item);
      } else {
        return this.normalizeGeneric(jobId, source, item);
      }
    });
  }

  private normalizeGithub(jobId: string, item: any): NormalizedData {
    const externalId = String(item.id || randomUUID());
    const eventType = item.type || 'Event';
    const repoName = item.repo?.name || 'unknown-repo';
    const title = `${eventType} in ${repoName}`;
    const author = item.actor?.login || 'anonymous';
    const url = item.repo?.url || `https://github.com/${repoName}`;
    const publishedAt = item.created_at ? new Date(item.created_at) : new Date();

    return new NormalizedData({
      id: randomUUID(),
      jobId,
      source: 'github',
      externalId,
      title,
      content: `GitHub activity type: ${eventType} by ${author} in repository ${repoName}`,
      author,
      url,
      publishedAt,
      metadata: {
        rawType: eventType,
        actor: item.actor,
        repo: item.repo,
        payloadSummary: item.payload ? JSON.stringify(item.payload).substring(0, 100) : ''
      },
      ingestedAt: new Date()
    });
  }

  private normalizeReddit(jobId: string, item: any): NormalizedData {
    const externalId = String(item.id || randomUUID());
    const title = item.title || 'No Title';
    const author = item.author || 'anonymous';
    const content = item.selftext || '';
    const url = item.permalink ? `https://reddit.com${item.permalink}` : 'https://reddit.com';
    
    // Reddit API created_utc is in seconds
    const publishedAt = item.created_utc 
      ? new Date(item.created_utc * 1000) 
      : new Date();

    return new NormalizedData({
      id: randomUUID(),
      jobId,
      source: 'reddit',
      externalId,
      title,
      content,
      author,
      url,
      publishedAt,
      metadata: {
        score: item.score || 0,
        subreddit: item.subreddit || 'all',
        numComments: item.num_comments || 0
      },
      ingestedAt: new Date()
    });
  }

  private normalizeGeneric(jobId: string, source: string, item: any): NormalizedData {
    const externalId = String(item.id || randomUUID());
    const title = item.title || 'Generic Aggregated Item';
    const content = item.content || item.body || JSON.stringify(item);
    const author = item.author || 'system';
    const url = item.url || '';
    const publishedAt = item.publishedAt ? new Date(item.publishedAt) : new Date();

    return new NormalizedData({
      id: randomUUID(),
      jobId,
      source,
      externalId,
      title,
      content,
      author,
      url,
      publishedAt,
      metadata: item.metadata || {},
      ingestedAt: new Date()
    });
  }
}
export const DataNormalizationServiceToken = Symbol('DataNormalizationService');
