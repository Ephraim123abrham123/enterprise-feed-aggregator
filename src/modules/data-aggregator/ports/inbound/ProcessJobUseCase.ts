export interface ProcessJobUseCase {
  execute(jobId: string): Promise<void>;
}
export const ProcessJobUseCaseToken = Symbol('ProcessJobUseCase');
