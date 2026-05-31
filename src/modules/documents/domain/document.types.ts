export interface DocumentDto {
  id: string;
  userId: string;
  title: string;
  contentHtml: string;
  contentByteLength: number;
  lastSavedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentListItemDto {
  id: string;
  title: string;
  contentByteLength: number;
  lastSavedAt: Date;
  updatedAt: Date;
  createdAt: Date;
}

export interface PaginatedDocuments {
  items: DocumentListItemDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
