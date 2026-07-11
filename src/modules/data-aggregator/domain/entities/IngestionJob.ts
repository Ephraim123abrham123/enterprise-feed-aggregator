export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface IngestionJobProps {
  id: string;
  source: string;
  status: JobStatus;
  params: Record<string, any>;
  error?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class IngestionJob {
  private readonly props: IngestionJobProps;

  constructor(props: IngestionJobProps) {
    this.props = { ...props };
  }

  get id(): string {
    return this.props.id;
  }

  get source(): string {
    return this.props.source;
  }

  get status(): JobStatus {
    return this.props.status;
  }

  get params(): Record<string, any> {
    return this.props.params;
  }

  get error(): string | null | undefined {
    return this.props.error;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // Pure domain operations
  public markAsProcessing(): IngestionJob {
    return new IngestionJob({
      ...this.props,
      status: 'PROCESSING',
      updatedAt: new Date(),
    });
  }

  public markAsCompleted(): IngestionJob {
    return new IngestionJob({
      ...this.props,
      status: 'COMPLETED',
      updatedAt: new Date(),
    });
  }

  public markAsFailed(errorMessage: string): IngestionJob {
    return new IngestionJob({
      ...this.props,
      status: 'FAILED',
      error: errorMessage,
      updatedAt: new Date(),
    });
  }

  public toObject(): IngestionJobProps {
    return { ...this.props };
  }
}
