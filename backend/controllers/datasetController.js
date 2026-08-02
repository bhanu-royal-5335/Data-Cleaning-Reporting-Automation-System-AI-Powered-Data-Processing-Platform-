const path = require('path');
const fs = require('fs');
const axios = require('axios');
const Dataset = require('../models/Dataset');
const AuditLog = require('../models/AuditLog');
const { getIsConnected } = require('../config/db');

// In-Memory dataset store fallback
let mockDatasets = [];

exports.uploadDataset = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No dataset file uploaded' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const fileType = path.extname(originalName).replace('.', '').toLowerCase();

    const pythonUrl = process.env.PYTHON_API || 'http://localhost:5001';
    let analysisData = {
      rows: 0,
      columns: 0,
      missing_values: 0,
      duplicates: 0,
      column_types: {},
      analytics: {},
      ai_suggestions: []
    };

    try {
      const response = await axios.post(`${pythonUrl}/analyze`, { file_path: filePath });
      analysisData = response.data;
    } catch (pyErr) {
      console.warn(`Python Service Warning during analysis: ${pyErr.message}`);
    }

    const datasetObj = {
      user: req.user.id,
      name: originalName.split('.')[0],
      originalName: originalName,
      fileType: fileType,
      rawFilePath: filePath,
      status: 'analyzed',
      rows: analysisData.rows || 0,
      columns: analysisData.columns || 0,
      missingValues: analysisData.missing_values || 0,
      duplicates: analysisData.duplicates || 0,
      outliers: 0,
      qualityScore: Math.max(0, 100 - (analysisData.missing_values * 2) - (analysisData.duplicates * 5)),
      cleaningAccuracy: 100.0,
      columnTypes: analysisData.column_types || {},
      analytics: analysisData.analytics || {},
      aiSuggestions: analysisData.ai_suggestions || [],
      auditLog: [`Dataset uploaded: ${originalName} (${analysisData.rows} rows, ${analysisData.columns} cols).`],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (getIsConnected()) {
      const dataset = await Dataset.create(datasetObj);
      await AuditLog.create({
        user: req.user.id,
        action: 'UPLOAD_DATASET',
        datasetId: dataset._id,
        datasetName: dataset.name,
        details: `Uploaded ${originalName}`
      });
      return res.status(201).json(dataset);
    } else {
      datasetObj._id = 'ds-' + Date.now();
      mockDatasets.unshift(datasetObj);
      return res.status(201).json(datasetObj);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDatasets = async (req, res) => {
  try {
    if (getIsConnected()) {
      const datasets = await Dataset.find({ user: req.user.id }).sort({ createdAt: -1 });
      return res.json(datasets);
    }
    return res.json(mockDatasets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDatasetById = async (req, res) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      const dataset = await Dataset.findById(id);
      if (dataset) return res.json(dataset);
      return res.status(404).json({ message: 'Dataset not found' });
    }
    const dataset = mockDatasets.find(d => String(d._id) === String(id));
    if (dataset) return res.json(dataset);
    return res.status(404).json({ message: 'Dataset not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteDataset = async (req, res) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      const dataset = await Dataset.findByIdAndDelete(id);
      if (!dataset) return res.status(404).json({ message: 'Dataset not found' });
      await AuditLog.create({
        user: req.user.id,
        action: 'DELETE_DATASET',
        datasetId: id,
        details: `Deleted dataset ${dataset.name}`
      });
      return res.json({ message: 'Dataset deleted successfully' });
    }
    mockDatasets = mockDatasets.filter(d => String(d._id) !== String(id));
    return res.json({ message: 'Dataset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateDataset = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (getIsConnected()) {
      const dataset = await Dataset.findByIdAndUpdate(id, { ...updates, updatedAt: new Date() }, { new: true });
      return res.json(dataset);
    }
    const dsIndex = mockDatasets.findIndex(d => String(d._id) === String(id));
    if (dsIndex !== -1) {
      mockDatasets[dsIndex] = { ...mockDatasets[dsIndex], ...updates, updatedAt: new Date() };
      return res.json(mockDatasets[dsIndex]);
    }
    return res.status(404).json({ message: 'Dataset not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMockDatasets = () => mockDatasets;
