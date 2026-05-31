import { z } from 'zod';

const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

const authTokensSchema = z.object({
  accessToken: z.string(),
  user: z.object({
    id: z.string(),
    email: z.string(),
    name: z.string().optional(),
    passwordHash: z.undefined().optional(),
  }),
});

const authSuccessSchema = z.object({
  success: z.literal(true),
  data: authTokensSchema,
});

const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
});

const userSuccessSchema = z.object({
  success: z.literal(true),
  data: userSchema,
});

const documentSchema = z.object({
  id: z.string(),
  userId: z.string().optional(),
  title: z.string(),
  contentHtml: z.string().optional(),
  contentByteLength: z.number().optional(),
  lastSavedAt: z.coerce.date().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
});

const documentListItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  contentByteLength: z.number(),
  lastSavedAt: z.coerce.date(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  contentHtml: z.undefined().optional(),
});

const documentListSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(documentListItemSchema),
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

const documentSuccessSchema = z.object({
  success: z.literal(true),
  data: documentSchema,
});

export function parseAuthSuccess(body: unknown): z.infer<typeof authTokensSchema> {
  return authSuccessSchema.parse(body).data;
}

export function parseUserSuccess(body: unknown): z.infer<typeof userSchema> {
  return userSuccessSchema.parse(body).data;
}

export function parseDocumentSuccess(body: unknown): z.infer<typeof documentSchema> {
  return documentSuccessSchema.parse(body).data;
}

export function parseDocumentListSuccess(
  body: unknown,
): z.infer<typeof documentListSchema>['data'] {
  return documentListSchema.parse(body).data;
}

export function parseApiError(body: unknown): z.infer<typeof apiErrorSchema>['error'] {
  return apiErrorSchema.parse(body).error;
}
