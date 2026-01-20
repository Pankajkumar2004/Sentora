const express = require('express');
const router = express.Router();
const { listEntries, createEntry, getEntry, deleteEntry } = require('../controllers/entriesController');
const selfDestructService = require('../services/selfDestructService');

router.get('/', listEntries);
router.post('/', createEntry);
router.get('/:id', getEntry);
router.delete('/:id', deleteEntry);

// Self-destruct endpoint
router.post('/:id/self-destruct', (req, res, next) => {
  try {
    const { days } = req.body;
    if (!days || days < 1) {
      return res.status(400).json({ error: 'Invalid days value' });
    }
    const success = selfDestructService.enableSelfDestruct(req.params.id, parseInt(days));
    if (success) {
      res.json({ success: true, message: `Entry will self-destruct in ${days} days` });
    } else {
      res.status(404).json({ error: 'Entry not found' });
    }
  } catch (err) {
    next(err);
  }
});

module.exports = router;
