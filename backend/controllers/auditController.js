const AuditLog = require('../models/AuditLog');
const { getIsConnected } = require('../config/db');

exports.getAuditLogs = async (req, res) => {
  try {
    if (getIsConnected()) {
      const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
      return res.json(logs);
    }
    // Mock audit logs fallback
    return res.json([
      {
        _id: 'log-1',
        action: 'CLEAN_DATASET',
        datasetName: 'dirty_customer_sales',
        details: 'Applied Mean Imputation & IQR Outlier Capping (Score 98.5%)',
        timestamp: new Date(Date.now() - 1000 * 60 * 15)
      },
      {
        _id: 'log-2',
        action: 'UPLOAD_DATASET',
        datasetName: 'dirty_customer_sales',
        details: 'Uploaded dirty_customer_sales.csv (11 rows, 16 cols)',
        timestamp: new Date(Date.now() - 1000 * 60 * 45)
      }
    ]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
