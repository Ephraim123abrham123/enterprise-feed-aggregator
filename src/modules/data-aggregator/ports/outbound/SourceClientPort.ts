export interface SourceClientPort {
  supports(source: string): boolean;
  fetch(params: Record<string, any>): Promise<any[]>;
}
export const SourceClientPortToken = Symbol('SourceClientPort');
