const express = require('express');
const router = express.Router();
const {
  createShortUrlController,
  getStatsController,
  getAllUrlsController
} = require('../controllers/url.controller');

router.post('/shorturls', createShortUrlController);

router.get('/stats/:shortcode', getStatsController);

router.get('/shorturls', getAllUrlsController);

module.exports = router;