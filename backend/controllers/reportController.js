const path = require('path');
const fs = require('fs');
const axios = require('axios');
const Dataset = require('../models/Dataset');
const AuditLog = require('../models/AuditLog');
const { getIsConnected } = require('../config/db');
const { getMockDatasets } = require('./datasetController');

exports.generateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { type = 'pdf' } = req.query; // pdf, html, excel, csv

    let dataset;
    if (getIsConnected()) {
      dataset = await Dataset.findById(id);
    } else {
      dataset = getMockDatasets().find(d => String(d._id) === String(id));
    }

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    // Direct CSV or Excel file download
    if (type === 'csv' && dataset.cleanedCsvPath && fs.existsSync(dataset.cleanedCsvPath)) {
      return res.download(dataset.cleanedCsvPath, `${dataset.name}_cleaned.csv`);
    }
    if (type === 'excel' && dataset.cleanedExcelPath && fs.existsSync(dataset.cleanedExcelPath)) {
      return res.download(dataset.cleanedExcelPath, `${dataset.name}_cleaned.xlsx`);
    }

    // PDF / HTML generation via Python microservice
    const pythonUrl = process.env.PYTHON_API || 'http://localhost:5001';
    const outputFileName = `${dataset.name}_report.${type === 'pdf' ? 'pdf' : 'html'}`;
    const outputPath = path.join(path.dirname(dataset.rawFilePath), outputFileName);

    const pyResponse = await axios.post(`${pythonUrl}/report`, {
      raw_file_path: dataset.rawFilePath,
      clean_file_path: dataset.cleanedCsvPath || dataset.rawFilePath,
      type: type,
      output_path: outputPath,
      stats: {
        initial_rows: dataset.rows,
        final_rows: dataset.rows,
        initial_cols: dataset.columns,
        final_cols: dataset.columns,
        quality_score: dataset.qualityScore,
        cleaning_accuracy: dataset.cleaningAccuracy,
        missing_values_before: dataset.missingValues,
        missing_values_after: 0,
        duplicates_before: dataset.duplicates,
        outliers_detected: dataset.outliers
      },
      audit_log: dataset.auditLog || []
    });

    if (fs.existsSync(outputPath)) {
      return res.download(outputPath, outputFileName);
    }

    res.status(500).json({ message: 'Failed to generate report file' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
