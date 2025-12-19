const express = require('express');
const {
    getDashboard,
    getReports,
    updateFees,
    getStudentsOnHold
} = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard', getDashboard);
router.get('/reports', getReports);
router.post('/fees/update', updateFees);
router.get('/students/hold', getStudentsOnHold);

module.exports = router;
