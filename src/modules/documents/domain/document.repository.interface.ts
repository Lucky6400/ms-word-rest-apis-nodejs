import type { DocumentDto, DocumentListItemDto } from './document.types.js';

export interface CreateDocumentInput {
  userId: string;
  title: string;
  contentHtml: string;
  contentByteLength: number;
}

export interface UpdateDocumentInput {
  title?: string;
  contentHtml?: string;
  contentByteLength?: number;
}

export interface DocumentRecord {
  _id: string;
  userId: string;
  title: string;
  contentHtml: string;
  contentByteLength: number;
  lastSavedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListDocumentsOptions {
  userId: string;
  page: number;
  limit: number;
}

export interface IDocumentRepository {
  create(input: CreateDocumentInput): Promise<DocumentRecord>;
  findByIdForUser(id: string, userId: string): Promise<DocumentRecord | null>;
  listForUser(options: ListDocumentsOptions): Promise<{
    items: DocumentListItemDto[];
    total: number;
  }>;
  updateForUser(
    id: string,
    userId: string,
    input: UpdateDocumentInput,
  ): Promise<DocumentRecord | null>;
  deleteForUser(id: string, userId: string): Promise<boolean>;
  toDto(record: DocumentRecord): DocumentDto;
  toListItem(record: DocumentRecord): DocumentListItemDto;
}
