'use client';

import { Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from '@/lib/constants';
import { cn } from '@/lib/cn';

export const FileDropzone = ({
  onDrop,
  disabled,
  compact = false,
}: {
  onDrop: (files: File[]) => void;
  disabled?: boolean;
  compact?: boolean;
}) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    maxSize: MAX_FILE_SIZE_BYTES,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'message/rfc822': ['.eml'],
    },
  });

  if (compact) {
    return (
      <div
        {...getRootProps({
          className: cn(
            'border-border hover:bg-surface-2 flex h-9 w-9 items-center justify-center rounded-md border transition-colors',
            isDragActive && 'ring-2 ring-accent ring-offset-2 ring-offset-background',
            disabled && 'pointer-events-none opacity-50',
          ),
        })}
        role="button"
        aria-label="Attach file"
      >
        <input {...getInputProps()} aria-label="Attach file" />
        <Upload size={14} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      {...getRootProps({
        className: cn(
          'border-border bg-surface text-muted hover:bg-surface-2 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors',
          isDragActive && 'border-accent text-accent',
          disabled && 'pointer-events-none opacity-50',
        ),
      })}
      role="button"
      tabIndex={0}
      aria-label="Drop file or click to upload"
    >
      <input {...getInputProps()} />
      <Upload size={20} />
      <p className="text-sm">
        {isDragActive ? 'Drop the file here' : 'Drag a file or click to upload'}
      </p>
      <p className="text-xs">{ACCEPTED_EXTENSIONS.join(', ')} · max 10 MB</p>
    </div>
  );
};
