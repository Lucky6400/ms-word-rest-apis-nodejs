import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().trim().max(200).optional(),
  contentHtml: z.string().optional(),
});

export const updateDocumentSchema = z
  .object({
    title: z.string().trim().max(200).optional(),
    contentHtml: z.string().optional(),
  })
  .refine((data) => data.title !== undefined || data.contentHtml !== undefined, {
    message: 'At least one of title or contentHtml must be provided',
  });

export const listDocumentsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const documentIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid document id'),
});
