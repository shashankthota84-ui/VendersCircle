// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const { getPublicShowcase } = require('../controllers/publicController');

router.get('/showcase', getPublicShowcase);

module.exports = router;
