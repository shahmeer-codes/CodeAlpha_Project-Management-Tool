const express = require('express');
const router = express.Router();
const { getChatHistory } = require('../controllers/chat.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/:projectId', protect, getChatHistory);

module.exports = router;
