import { Injectable } from '@nestjs/common';
import { SourceClientPort } from '../../../ports/outbound/SourceClientPort';

@Injectable()
export class RedditMockClientAdapter implements SourceClientPort {
  public supports(source: string): boolean {
    return source.toLowerCase() === 'reddit';
  }

  public async fetch(params: Record<string, any>): Promise<any[]> {
    // Simulate external network delay
    await new Promise((resolve) => setTimeout(resolve, 80));

    const limit = params.limit || 10;
    const query = params.query || 'typescript';
    const mockPosts = [];

    for (let i = 0; i < limit; i++) {
      mockPosts.push({
        id: `t3_${Math.random().toString(36).substring(2, 8)}`,
        title: `Discussion about ${query} - Thread ${i}`,
        selftext: `Analyzing the performance and ecosystem details of ${query}. Complete write up in thread ${i}.`,
        author: `reddit-user-${i}`,
        permalink: `/r/${query}/comments/post-${i}/${query}-discussion/`,
        // Hourly steps backward in seconds
        created_utc: Math.floor((Date.now() - i * 3600000) / 1000),
        score: Math.floor(Math.random() * 400) + 100,
        subreddit: query,
        num_comments: Math.floor(Math.random() * 30),
      });
    }

    return mockPosts;
  }
}
export const RedditMockClientAdapterToken = Symbol('RedditMockClientAdapter');
