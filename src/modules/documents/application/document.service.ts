import { NotFoundError } from '@/core/errors/app.error.js';
import {
  assertContentWithinLimit,
  computeContentByteLength,
} from '@/shared/utils/content-size.js';
import type { DocumentDto, PaginatedDocuments } from '../domain/document.types.js';
import type { IDocumentRepository } from '../domain/document.repository.interface.js';

export interface CreateDocumentServiceInput {
  userId: string;
  title?: string;
  contentHtml?: string;
}

export interface UpdateDocumentServiceInput {
  title?: string;
  contentHtml?: string;
}

export interface ListDocumentsQuery {
  page?: number;
  limit?: number;
}

export class DocumentService {
  constructor(private readonly documentRepository: IDocumentRepository) {}

  async create(input: CreateDocumentServiceInput): Promise<DocumentDto> {
    const contentHtml = input.contentHtml ?? '';
    const contentByteLength = assertContentWithinLimit(contentHtml);
    const record = await this.documentRepository.create({
      userId: input.userId,
      title: input.title?.trim() || 'Untitled',
      contentHtml,
      contentByteLength,
    });
    return this.documentRepository.toDto(record);
  }

  async getById(id: string, userId: string): Promise<DocumentDto> {
    const record = await this.documentRepository.findByIdForUser(id, userId);
    if (!record) {
      throw new NotFoundError('Document not found');
    }
    return this.documentRepository.toDto(record);
  }

  async list(userId: string, query: ListDocumentsQuery): Promise<PaginatedDocuments> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? Math.min(query.limit, 100) : 20;

    const { items, total } = await this.documentRepository.listForUser({
      userId,
      page,
      limit,
    });

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async update(
    id: string,
    userId: string,
    input: UpdateDocumentServiceInput,
  ): Promise<DocumentDto> {
    const existing = await this.documentRepository.findByIdForUser(id, userId);
    if (!existing) {
      throw new NotFoundError('Document not found');
    }

    const updatePayload: {
      title?: string;
      contentHtml?: string;
      contentByteLength?: number;
    } = {};

    if (input.title !== undefined) {
      updatePayload.title = input.title.trim() || 'Untitled';
    }

    if (input.contentHtml !== undefined) {
      updatePayload.contentHtml = input.contentHtml;
      updatePayload.contentByteLength = assertContentWithinLimit(input.contentHtml);
    }

    const updated = await this.documentRepository.updateForUser(
      id,
      userId,
      updatePayload,
    );

    if (!updated) {
      throw new NotFoundError('Document not found');
    }

    return this.documentRepository.toDto(updated);
  }

  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.documentRepository.deleteForUser(id, userId);
    if (!deleted) {
      throw new NotFoundError('Document not found');
    }
  }

  validateContentSize(contentHtml: string): number {
    return assertContentWithinLimit(contentHtml);
  }

  measureContentSize(contentHtml: string): number {
    return computeContentByteLength(contentHtml);
  }
}
