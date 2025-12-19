const express = require('express');
const {
    addStudent,
    registerCourses,
    getStudentPerformance,
    getFinancialStatus,
    getAllStudents,
    updateStudent,
    updateCredits,
    deleteStudent,
    getStudentById,
} = require('../controllers/studentController');

const router = express.Router();

router.post('/students', addStudent);
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.put('/students/:id', updateStudent);
router.put('/students/:id/credits', updateCredits);
router.delete('/students/:id', deleteStudent);
router.post('/students/:id/courses', registerCourses);
router.get('/students/:id/performance', getStudentPerformance);
router.get('/students/:id/financial-status', getFinancialStatus);

module.exports = router;
