const express = require('express');
const {
    recordPayment,
    calculateFees,
    calculateFeesByCredits,
    getBalance,
    applyScholarship,
    getReports
} = require('../controllers/financeController');

const router = express.Router();

router.post('/transactions', recordPayment);
router.post('/calculate-fees', calculateFees);
router.get('/calculate-by-credits/:studentID', calculateFeesByCredits);
router.get('/:id/balance', getBalance);
router.post('/scholarships', applyScholarship);
router.get('/reports', getReports);

module.exports = router;
