const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  originalName: { type: String, required: true },
  fileType: { type: String, required: true }, // csv, xlsx, xls
  rawFilePath: { type: String, required: true },
  cleanedCsvPath: { type: String, default: '' },
  cleanedExcelPath: { type: String, default: '' },
  pdfReportPath: { type: String, default: '' },
  htmlReportPath: { type: String, default: '' },
  status: { type: String, enum: ['uploaded', 'analyzed', 'cleaning', 'cleaned', 'failed'], default: 'uploaded' },
  rows: { type: Number, default: 0 },
  columns: { type: Number, default: 0 },
  missingValues: { type: Number, default: 0 },
  duplicates: { type: Number, default: 0 },
  outliers: { type: Number, default: 0 },
  qualityScore: { type: Number, default: 100.0 },
  cleaningAccuracy: { type: Number, default: 100.0 },
  columnTypes: { type: Object, default: {} },
  analytics: { type: Object, default: {} },
  aiSuggestions: { type: Array, default: [] },
  auditLog: { type: Array, default: [] },
  cleaningOptions: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Dataset', datasetSchema);
