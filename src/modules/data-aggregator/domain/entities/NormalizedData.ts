export interface NormalizedDataProps {
  id: string;
  jobId: string;
  source: string;
  externalId: string;
  title: string;
  content: string;
  author: string;
  url: string;
  publishedAt: Date;
  metadata: Record<string, any>;
  ingestedAt: Date;
}

export class NormalizedData {
  private readonly props: NormalizedDataProps;

  constructor(props: NormalizedDataProps) {
    this.props = { ...props };
  }

  get id(): string {
    return this.props.id;
  }

  get jobId(): string {
    return this.props.jobId;
  }

  get source(): string {
    return this.props.source;
  }

  get externalId(): string {
    return this.props.externalId;
  }

  get title(): string {
    return this.props.title;
  }

  get content(): string {
    return this.props.content;
  }

  get author(): string {
    return this.props.author;
  }

  get url(): string {
    return this.props.url;
  }

  get publishedAt(): Date {
    return this.props.publishedAt;
  }

  get metadata(): Record<string, any> {
    return this.props.metadata;
  }

  get ingestedAt(): Date {
    return this.props.ingestedAt;
  }

  public toObject(): NormalizedDataProps {
    return { ...this.props };
  }
}
