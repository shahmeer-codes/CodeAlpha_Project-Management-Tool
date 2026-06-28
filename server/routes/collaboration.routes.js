const express = require('express');
const router = express.Router();
const { 
    sendRequest, 
    acceptRequest, 
    rejectRequest, 
    getRequests 
} = require('../controllers/collaboration.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/send', protect, sendRequest);
router.get('/requests', protect, getRequests);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/reject', protect, rejectRequest);

module.exports = router;
