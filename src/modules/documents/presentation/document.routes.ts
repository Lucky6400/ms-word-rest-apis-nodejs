import { Router } from 'express';
import { validate } from '@/shared/middleware/validate.middleware.js';
import type { DocumentController } from './document.controller.js';
import {
  createDocumentSchema,
  documentIdParamSchema,
  listDocumentsQuerySchema,
  updateDocumentSchema,
} from '../dto/document.dto.js';
import { asyncHandler } from '@/shared/utils/async-handler.js';
import type { AuthenticateMiddleware } from '@/shared/middleware/authenticate.middleware.types.js';

export function createDocumentRoutes(
  documentController: DocumentController,
  authenticate: AuthenticateMiddleware,
): Router {
  const router = Router();

  router.use(authenticate);

  router.post('/', validate(createDocumentSchema), asyncHandler(documentController.create));
  router.get('/', validate(listDocumentsQuerySchema, 'query'), asyncHandler(documentController.list));
  router.get(
    '/:id',
    validate(documentIdParamSchema, 'params'),
    asyncHandler(documentController.getById),
  );
  router.patch(
    '/:id',
    validate(documentIdParamSchema, 'params'),
    validate(updateDocumentSchema),
    asyncHandler(documentController.update),
  );
  router.delete(
    '/:id',
    validate(documentIdParamSchema, 'params'),
    asyncHandler(documentController.delete),
  );

  return router;
}
