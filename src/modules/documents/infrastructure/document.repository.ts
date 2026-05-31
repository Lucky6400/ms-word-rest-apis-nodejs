import type {
  CreateDocumentInput,
  DocumentRecord,
  IDocumentRepository,
  ListDocumentsOptions,
  UpdateDocumentInput,
} from '../domain/document.repository.interface.js';
import type { DocumentDto, DocumentListItemDto } from '../domain/document.types.js';
import { DocumentModel } from './document.model.js';

export class DocumentRepository implements IDocumentRepository {
  async create(input: CreateDocumentInput): Promise<DocumentRecord> {
    const now = new Date();
    const doc = await DocumentModel.create({
      userId: input.userId,
      title: input.title,
      contentHtml: input.contentHtml,
      contentByteLength: input.contentByteLength,
      lastSavedAt: now,
    });
    return this.toRecord(doc);
  }

  async findByIdForUser(id: string, userId: string): Promise<DocumentRecord | null> {
    const doc = await DocumentModel.findOne({ _id: id, userId }).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async listForUser(
    options: ListDocumentsOptions,
  ): Promise<{ items: DocumentListItemDto[]; total: number }> {
    const { userId, page, limit } = options;
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      DocumentModel.find({ userId })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title contentByteLength lastSavedAt createdAt updatedAt')
        .lean()
        .exec(),
      DocumentModel.countDocuments({ userId }).exec(),
    ]);

    const items = docs.map((doc) => ({
      id: doc._id.toString(),
      title: doc.title,
      contentByteLength: doc.contentByteLength,
      lastSavedAt: doc.lastSavedAt,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    }));

    return { items, total };
  }

  async updateForUser(
    id: string,
    userId: string,
    input: UpdateDocumentInput,
  ): Promise<DocumentRecord | null> {
    const update: Record<string, unknown> = { ...input, lastSavedAt: new Date() };
    const doc = await DocumentModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: update },
      { returnDocument: 'after' },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async deleteForUser(id: string, userId: string): Promise<boolean> {
    const result = await DocumentModel.deleteOne({ _id: id, userId }).exec();
    return result.deletedCount > 0;
  }

  toDto(record: DocumentRecord): DocumentDto {
    return {
      id: record._id,
      userId: record.userId,
      title: record.title,
      contentHtml: record.contentHtml,
      contentByteLength: record.contentByteLength,
      lastSavedAt: record.lastSavedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  toListItem(record: DocumentRecord): DocumentListItemDto {
    return {
      id: record._id,
      title: record.title,
      contentByteLength: record.contentByteLength,
      lastSavedAt: record.lastSavedAt,
      updatedAt: record.updatedAt,
      createdAt: record.createdAt,
    };
  }

  private toRecord(doc: {
    _id: { toString(): string };
    userId: { toString(): string };
    title: string;
    contentHtml: string;
    contentByteLength: number;
    lastSavedAt: Date;
    createdAt: Date;
    updatedAt: Date;
  }): DocumentRecord {
    return {
      _id: doc._id.toString(),
      userId: doc.userId.toString(),
      title: doc.title,
      contentHtml: doc.contentHtml,
      contentByteLength: doc.contentByteLength,
      lastSavedAt: doc.lastSavedAt,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
