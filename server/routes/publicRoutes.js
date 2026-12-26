// Part 2 - Product CRUD APIs & MongoDB Integration
const express = require('express');
const router = express.Router();
const { getPublicShowcase } = require('../controllers/publicController');

router.get('/showcase', getPublicShowcase);

module.exports = router;
