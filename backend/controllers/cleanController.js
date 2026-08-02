const path = require('path');
const axios = require('axios');
const Dataset = require('../models/Dataset');
const AuditLog = require('../models/AuditLog');
const { getIsConnected } = require('../config/db');
const { getMockDatasets } = require('./datasetController');

exports.cleanDataset = async (req, res) => {
  try {
    const { id } = req.params;
    const cleaningOptions = req.body || {};

    let dataset;
    if (getIsConnected()) {
      dataset = await Dataset.findById(id);
    } else {
      dataset = getMockDatasets().find(d => String(d._id) === String(id));
    }

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    const pythonUrl = process.env.PYTHON_API || 'http://localhost:5001';
    const outputDir = path.dirname(dataset.rawFilePath);

    const pyResponse = await axios.post(`${pythonUrl}/clean`, {
      file_path: dataset.rawFilePath,
      output_dir: outputDir,
      options: cleaningOptions
    });

    const result = pyResponse.data;
    if (!result.success) {
      return res.status(500).json({ message: 'Python data cleaning pipeline failed' });
    }

    const updatedFields = {
      status: 'cleaned',
      cleanedCsvPath: result.cleaned_csv_path,
      cleanedExcelPath: result.cleaned_excel_path,
      rows: result.stats.final_rows,
      columns: result.stats.final_cols,
      missingValues: result.stats.missing_values_after,
      duplicates: result.stats.duplicates_before,
      outliers: result.stats.outliers_detected,
      qualityScore: result.stats.quality_score,
      cleaningAccuracy: result.stats.cleaning_accuracy,
      analytics: result.analytics,
      aiSuggestions: result.ai_suggestions,
      auditLog: result.audit_log,
      cleaningOptions: cleaningOptions,
      updatedAt: new Date()
    };

    if (getIsConnected()) {
      const updatedDs = await Dataset.findByIdAndUpdate(id, updatedFields, { new: true });
      await AuditLog.create({
        user: req.user.id,
        action: 'CLEAN_DATASET',
        datasetId: id,
        datasetName: dataset.name,
        details: `Cleaned dataset with quality score ${result.stats.quality_score}%`
      });
      return res.json({ success: true, dataset: updatedDs, previewData: result.preview_data });
    } else {
      Object.assign(dataset, updatedFields);
      return res.json({ success: true, dataset: dataset, previewData: result.preview_data });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
