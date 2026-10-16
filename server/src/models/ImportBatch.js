import mongoose from 'mongoose';

const importBatchSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    licenseNote: {
      type: String,
      required: true,
      trim: true
    },
    sourceProvider: {
      type: String,
      default: 'Imported Dataset'
    },
    counts: {
      total: { type: Number, default: 0 },
      imported: { type: Number, default: 0 },
      skipped: { type: Number, default: 0 },
      failed: { type: Number, default: 0 }
    },
    errorDetails: [
      {
        row: Number,
        identifier: String,
        reason: String
      }
    ]
  },
  {
    timestamps: true
  }
);

export const ImportBatch = mongoose.model('ImportBatch', importBatchSchema);
export default ImportBatch;
