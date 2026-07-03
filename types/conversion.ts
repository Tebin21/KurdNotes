import type { SourceFormat } from '@/types/library';

export const JOB_STATUSES = ['queued', 'converting', 'succeeded', 'failed', 'cancelled'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export type ConversionErrorKind =
  'provider-unavailable' | 'conversion-failed' | 'interrupted' | 'source-missing';

export interface ConversionJob {
  id: string;
  fileId: string;
  sourceFormat: SourceFormat;
  sourceUri: string;
  displayName: string;
  status: JobStatus;
  progress: number;
  errorKind: ConversionErrorKind | null;
  errorMessage: string | null;
  createdAt: number;
  updatedAt: number;
}
