import { getEnv } from '@/config/env.js';
import { PayloadTooLargeError } from '@/core/errors/app.error.js';

export function computeContentByteLength(contentHtml: string): number {
  return Buffer.byteLength(contentHtml, 'utf8');
}

export function assertContentWithinLimit(contentHtml: string): number {
  const byteLength = computeContentByteLength(contentHtml);
  const { MAX_DOCUMENT_BYTES } = getEnv();
  if (byteLength > MAX_DOCUMENT_BYTES) {
    throw new PayloadTooLargeError(
      `Document content exceeds maximum size of ${MAX_DOCUMENT_BYTES} bytes`,
    );
  }
  return byteLength;
}
