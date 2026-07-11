import { Injectable } from '@nestjs/common';
import { SourceClientPort } from '../../../ports/outbound/SourceClientPort';

@Injectable()
export class GithubMockClientAdapter implements SourceClientPort {
  public supports(source: string): boolean {
    return source.toLowerCase() === 'github';
  }

  public async fetch(params: Record<string, any>): Promise<any[]> {
    // Simulate external network delay
    await new Promise((resolve) => setTimeout(resolve, 50));

    const limit = params.limit || 10;
    const query = params.query || 'typescript';
    const mockEvents = [];
    const eventTypes = ['PushEvent', 'PullRequestEvent', 'IssuesEvent', 'WatchEvent'];

    for (let i = 0; i < limit; i++) {
      const type = eventTypes[i % eventTypes.length];
      mockEvents.push({
        id: `gh-evt-${Date.now()}-${i}`,
        type,
        actor: {
          id: 1000 + i,
          login: `github-user-${i}`,
          avatar_url: `https://github.com/github-user-${i}.png`,
        },
        repo: {
          id: 2000 + i,
          name: `community/${query}-repo-${i}`,
          url: `https://github.com/community/${query}-repo-${i}`,
        },
        payload: {
          action: type === 'IssuesEvent' ? 'opened' : 'push',
          commits: [
            {
              sha: `sha-${i}-${Math.random().toString(36).substring(7)}`,
              message: `Updating codebase for: ${query}`,
            },
          ],
        },
        // Hourly steps backward in time for time-series aggregation query reads simulation
        created_at: new Date(Date.now() - i * 3600000).toISOString(),
      });
    }

    return mockEvents;
  }
}
export const GithubMockClientAdapterToken = Symbol('GithubMockClientAdapter');
