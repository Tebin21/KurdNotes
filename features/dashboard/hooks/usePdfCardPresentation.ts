import { useTranslation } from 'react-i18next';
import { useConversionJobsStore } from '@/store/conversionJobsStore';
import type { FileEntity } from '@/types/library';

function formatBytes(bytes: number | null): string {
  if (bytes === null) return '';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface PdfCardPresentation {
  dateLabel: string;
  sizeLabel: string;
  isBusy: boolean;
  isFailed: boolean;
  /** Converted successfully but no thumbnail exists yet (or ever will) — the "blank file" visual state. */
  isEmpty: boolean;
  statusLabel: string | null;
}

export function usePdfCardPresentation(file: FileEntity): PdfCardPresentation {
  const { t } = useTranslation();
  const job = useConversionJobsStore((state) =>
    file.conversionJobId ? (state.jobs[file.conversionJobId] ?? null) : null
  );

  const isBusy = file.conversionStatus === 'queued' || file.conversionStatus === 'converting';
  const isFailed = file.conversionStatus === 'failed' || file.conversionStatus === 'cancelled';
  const isEmpty = !isBusy && !isFailed && !file.thumbnailUri;

  let statusLabel: string | null = null;
  if (file.conversionStatus === 'queued') {
    statusLabel = t('dashboard.conversion.queued');
  } else if (file.conversionStatus === 'converting') {
    statusLabel = t('dashboard.conversion.converting', {
      progress: Math.round((job?.progress ?? 0) * 100),
    });
  } else if (file.conversionStatus === 'cancelled') {
    statusLabel = t('dashboard.conversion.cancelled');
  } else if (file.conversionStatus === 'failed') {
    switch (job?.errorKind) {
      case 'provider-unavailable':
        statusLabel = t('dashboard.conversion.failedProviderUnavailable');
        break;
      case 'interrupted':
        statusLabel = t('dashboard.conversion.failedInterrupted');
        break;
      case 'source-missing':
        statusLabel = t('dashboard.conversion.failedSourceMissing');
        break;
      default:
        statusLabel = t('dashboard.conversion.failedGeneric');
    }
  }

  return {
    dateLabel: formatDate(file.updatedAt),
    sizeLabel: formatBytes(file.sizeBytes),
    isBusy,
    isFailed,
    isEmpty,
    statusLabel,
  };
}
