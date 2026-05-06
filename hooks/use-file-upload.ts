'use client';

import { useState } from 'react';

export type UploadedArtifact = {
  filename: string;
  storageObjectPath: string;
  mediaType: string;
  text: string;
  imageBase64?: string;
};

export const useFileUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File): Promise<UploadedArtifact | null> => {
    setIsUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(json.error ?? `Upload failed: ${res.status}`);
      }
      const json = (await res.json()) as Omit<UploadedArtifact, 'filename'> & {
        filename?: string;
      };
      return { ...json, filename: json.filename ?? file.name };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading, error };
};
