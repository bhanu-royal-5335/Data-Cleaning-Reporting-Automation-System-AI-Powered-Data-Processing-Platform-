const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  uploadDataset,
  getDatasets,
  getDatasetById,
  deleteDataset,
  updateDataset
} = require('../controllers/datasetController');

router.post('/upload', protect, upload.single('dataset'), uploadDataset);
router.get('/', protect, getDatasets);
router.get('/:id', protect, getDatasetById);
router.put('/:id', protect, updateDataset);
router.delete('/:id', protect, deleteDataset);

module.exports = router;
