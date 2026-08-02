const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { cleanDataset } = require('../controllers/cleanController');

router.post('/:id/clean', protect, cleanDataset);

module.exports = router;
