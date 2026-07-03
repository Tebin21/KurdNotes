import type { DocumentPickerAsset } from 'expo-document-picker';
import { generateId } from '@/utils/id';
import { parseFilename } from '@/utils/fileFormat';
import { useLibraryStore } from '@/store/libraryStore';
import { useConversionJobsStore } from '@/store/conversionJobsStore';
import { getProviderForFormat } from '@/services/conversion/registry';
import { generateThumbnail } from '@/services/conversion/thumbnailService';
import {
  ConversionCancelledError,
  ConversionProviderUnavailableError,
} from '@/services/conversion/errors';
import * as fileStorage from '@/services/library/fileStorage';
import type { ConversionJob } from '@/types/conversion';
import type { FileEntity } from '@/types/library';

/** In-flight abort controllers, keyed by job id. Not store state — controllers aren't serializable. */
const controllers = new Map<string, AbortController>();

/** Picks up a document, creates its (queued) library entry immediately, and starts converting it. */
export function startImport(asset: DocumentPickerAsset, parentId: string | null): FileEntity {
  const { displayName, sourceFormat } = parseFilename(asset.name);
  const jobId = generateId();

  const file = useLibraryStore.getState().createFile({ parentId, name: displayName, sourceFormat });
  const stagedUri = fileStorage.stageImport(asset.uri, jobId, asset.name);

  const job: ConversionJob = {
    id: jobId,
    fileId: file.id,
    sourceFormat,
    sourceUri: stagedUri,
    displayName,
    status: 'queued',
    progress: 0,
    errorKind: null,
    errorMessage: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  useConversionJobsStore.getState().enqueueJob(job);
  useLibraryStore.getState().updateFileConversionResult(file.id, { conversionJobId: jobId });

  void runJob(jobId);
  return file;
}

export async function runJob(jobId: string): Promise<void> {
  const job = useConversionJobsStore.getState().jobs[jobId];
  if (!job) return;

  const controller = new AbortController();
  controllers.set(jobId, controller);

  useConversionJobsStore.getState().setJobStatus(jobId, 'converting');
  useLibraryStore
    .getState()
    .updateFileConversionResult(job.fileId, { conversionStatus: 'converting' });

  try {
    const provider = getProviderForFormat(job.sourceFormat);
    const result = await provider.convert(
      {
        jobId: job.id,
        fileId: job.fileId,
        sourceUri: job.sourceUri,
        sourceFormat: job.sourceFormat,
        displayName: job.displayName,
      },
      (progress) => useConversionJobsStore.getState().setJobProgress(jobId, progress),
      controller.signal
    );

    useLibraryStore.getState().updateFileConversionResult(job.fileId, {
      conversionStatus: 'succeeded',
      pdfUri: result.pdfUri,
      sizeBytes: result.sizeBytes,
    });
    useConversionJobsStore.getState().setJobStatus(jobId, 'succeeded');

    try {
      await generateThumbnail(job.fileId, result.pdfUri);
    } catch {
      // Non-fatal — PdfCard falls back to a generic glyph when thumbnailUri stays null.
    }

    fileStorage.cleanupImportStaging(job.id);
  } catch (error) {
    if (error instanceof ConversionCancelledError) {
      useLibraryStore
        .getState()
        .updateFileConversionResult(job.fileId, { conversionStatus: 'cancelled' });
      useConversionJobsStore.getState().setJobStatus(jobId, 'cancelled');
    } else if (error instanceof ConversionProviderUnavailableError) {
      useLibraryStore
        .getState()
        .updateFileConversionResult(job.fileId, { conversionStatus: 'failed' });
      useConversionJobsStore.getState().setJobStatus(jobId, 'failed', {
        kind: 'provider-unavailable',
        message: error.message,
      });
    } else {
      useLibraryStore
        .getState()
        .updateFileConversionResult(job.fileId, { conversionStatus: 'failed' });
      useConversionJobsStore.getState().setJobStatus(jobId, 'failed', {
        kind: 'conversion-failed',
        message: error instanceof Error ? error.message : 'Conversion failed.',
      });
    }
  } finally {
    controllers.delete(jobId);
  }
}

/** Cooperative cancellation — providers check `signal.aborted` between awaited steps. */
export function cancelJob(jobId: string): void {
  controllers.get(jobId)?.abort();
}

export function retryJob(jobId: string): void {
  const oldJob = useConversionJobsStore.getState().jobs[jobId];
  if (!oldJob) return;

  if (!fileStorage.stagedSourceExists(oldJob.sourceUri)) {
    useConversionJobsStore.getState().setJobStatus(jobId, 'failed', {
      kind: 'source-missing',
      message: 'The original file is no longer available. Please re-import it.',
    });
    useLibraryStore
      .getState()
      .updateFileConversionResult(oldJob.fileId, { conversionStatus: 'failed' });
    return;
  }

  const newJobId = generateId();
  const newJob: ConversionJob = {
    ...oldJob,
    id: newJobId,
    status: 'queued',
    progress: 0,
    errorKind: null,
    errorMessage: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  useConversionJobsStore.getState().enqueueJob(newJob);
  useConversionJobsStore.getState().removeJob(jobId);
  useLibraryStore.getState().updateFileConversionResult(oldJob.fileId, {
    conversionStatus: 'queued',
    conversionJobId: newJobId,
  });

  void runJob(newJobId);
}

export function dismissJob(jobId: string): void {
  const job = useConversionJobsStore.getState().jobs[jobId];
  if (job) {
    fileStorage.cleanupImportStaging(job.id);
  }
  useConversionJobsStore.getState().removeJob(jobId);
}

/**
 * Boot-time sweep: any file left `queued`/`converting` after an app kill gets
 * a synthetic failed job (Retry re-attaches to the recovered staged source
 * when it survived; otherwise it's reported as `source-missing`) instead of
 * being silently stuck forever.
 */
export function reconcileInterruptedJobs(): void {
  const files = useLibraryStore.getState().files;
  for (const file of Object.values(files)) {
    if (file.conversionStatus !== 'queued' && file.conversionStatus !== 'converting') continue;

    const recoveredUri = file.conversionJobId
      ? fileStorage.findStagedSource(file.conversionJobId)
      : null;
    const jobId = generateId();
    const job: ConversionJob = {
      id: jobId,
      fileId: file.id,
      sourceFormat: file.sourceFormat,
      sourceUri: recoveredUri ?? '',
      displayName: file.name,
      status: 'failed',
      progress: 0,
      errorKind: recoveredUri ? 'interrupted' : 'source-missing',
      errorMessage: recoveredUri
        ? 'The app was closed before this import finished.'
        : 'The original file is no longer available. Please re-import it.',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    useConversionJobsStore.getState().enqueueJob(job);
    useLibraryStore.getState().updateFileConversionResult(file.id, {
      conversionStatus: 'failed',
      conversionJobId: jobId,
    });
  }
}
