import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { sendNoContent, sendSuccess } from '@/core/http/api-response.js';
import type { DocumentService } from '../application/document.service.js';
import type {
  createDocumentSchema,
  listDocumentsQuerySchema,
  updateDocumentSchema,
} from '../dto/document.dto.js';
import type { z } from 'zod';

type CreateBody = z.infer<typeof createDocumentSchema>;
type UpdateBody = z.infer<typeof updateDocumentSchema>;
type ListQuery = z.infer<typeof listDocumentsQuerySchema>;

export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const body = req.body as CreateBody;
    const doc = await this.documentService.create({
      userId: req.user!.id,
      title: body.title,
      contentHtml: body.contentHtml,
    });
    sendSuccess(res, StatusCodes.CREATED, doc);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.validatedQuery as ListQuery;
    const result = await this.documentService.list(req.user!.id, query);
    sendSuccess(res, StatusCodes.OK, result);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const doc = await this.documentService.getById(id, req.user!.id);
    sendSuccess(res, StatusCodes.OK, doc);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const body = req.body as UpdateBody;
    const doc = await this.documentService.update(id, req.user!.id, body);
    sendSuccess(res, StatusCodes.OK, doc);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    await this.documentService.delete(id, req.user!.id);
    sendNoContent(res);
  };
}
