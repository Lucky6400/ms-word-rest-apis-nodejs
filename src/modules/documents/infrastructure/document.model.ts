import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const documentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      default: 'Untitled',
    },
    contentHtml: {
      type: String,
      default: '',
    },
    contentByteLength: {
      type: Number,
      required: true,
      default: 0,
    },
    lastSavedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true },
);

documentSchema.index({ userId: 1, updatedAt: -1 });

export type DocumentMongo = InferSchemaType<typeof documentSchema> & {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
};

export const DocumentModel = mongoose.model('Document', documentSchema);
