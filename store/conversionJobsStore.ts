import { create } from 'zustand';
import type { ConversionErrorKind, ConversionJob, JobStatus } from '@/types/conversion';

interface ConversionJobsState {
  jobs: Record<string, ConversionJob>;
  enqueueJob: (job: ConversionJob) => void;
  setJobProgress: (id: string, progress: number) => void;
  setJobStatus: (
    id: string,
    status: JobStatus,
    error?: { kind: ConversionErrorKind; message: string | null }
  ) => void;
  removeJob: (id: string) => void;
}

/**
 * Deliberately NOT wrapped in zustand's `persist` (unlike every other store in
 * this app) — `AbortController`s and in-flight promises aren't serializable,
 * and job state is inherently session-scoped. See `LibraryBootGate`'s
 * `reconcileInterruptedJobs` sweep for how a job orphaned by an app kill is
 * recovered on next launch.
 */
export const useConversionJobsStore = create<ConversionJobsState>()((set) => ({
  jobs: {},

  enqueueJob: (job) => set((state) => ({ jobs: { ...state.jobs, [job.id]: job } })),

  setJobProgress: (id, progress) =>
    set((state) => {
      const job = state.jobs[id];
      if (!job) return state;
      return { jobs: { ...state.jobs, [id]: { ...job, progress, updatedAt: Date.now() } } };
    }),

  setJobStatus: (id, status, error) =>
    set((state) => {
      const job = state.jobs[id];
      if (!job) return state;
      return {
        jobs: {
          ...state.jobs,
          [id]: {
            ...job,
            status,
            errorKind: error?.kind ?? null,
            errorMessage: error?.message ?? null,
            updatedAt: Date.now(),
          },
        },
      };
    }),

  removeJob: (id) =>
    set((state) => {
      const nextJobs = { ...state.jobs };
      delete nextJobs[id];
      return { jobs: nextJobs };
    }),
}));
