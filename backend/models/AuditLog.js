const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true }, // e.g. UPLOAD_DATASET, CLEAN_DATASET, EXPORT_REPORT
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset' },
  datasetName: { type: String, default: '' },
  details: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
