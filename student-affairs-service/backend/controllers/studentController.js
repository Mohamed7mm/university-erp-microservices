const Student = require('../models/Student');
const Course = require('../models/Course');
const axios = require('axios');

// POST /api/students
exports.addStudent = async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.status(201).json({ message: 'Student added successfully', student });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/students/:id
exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findOne({ studentID: req.params.id });
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// PUT /api/students/:id
exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { studentID, profile, phone, email } = req.body;
        
        const student = await Student.findOne({ studentID: id });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        if (profile?.name) student.profile.name = profile.name;
        if (profile?.email || email) student.profile.email = profile?.email || email;
        if (profile?.phone || phone) student.profile.phone = profile?.phone || phone;

        // allow updating totalCredits via academicRecord.totalCredits or top-level totalCredits
        const incomingCredits = req.body?.academicRecord?.totalCredits ?? req.body?.totalCredits;
        if (typeof incomingCredits !== 'undefined') {
            const parsed = parseInt(incomingCredits, 10);
            if (!isNaN(parsed) && parsed >= 0) {
                student.academicRecord = student.academicRecord || {};
                student.academicRecord.totalCredits = parsed;
            }
        }

        await student.save();
        res.json({ message: 'Student updated successfully', student });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// DELETE /api/students/:id
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const student = await Student.findOneAndDelete({ studentID: id });
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student deleted successfully', student });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// POST /api/students/:id/courses
exports.registerCourses = async (req, res) => {
    try {
        const { id } = req.params;
        const { courses } = req.body; // array of courseID

        const student = await Student.findOne({ studentID: id });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        const dbCourses = await Course.find({ courseID: { $in: courses } });

        const totalCredits = dbCourses.reduce(
            (sum, c) => sum + (c.creditHours || 0),
            0
        );

        student.academicRecord.courses = courses;
        student.academicRecord.totalCredits = totalCredits;
        await student.save();

        // Trigger Finance service to calculate fees
        await axios.post('http://af-backend:5002/api/finance/calculate-fees', {
            studentID: id,
            totalCredits,
        });

        res.json({ message: 'Courses registered and fees requested', student });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// PUT /api/students/:id/credits
// تحديث عدد الساعات المعتمدة للطالب (totalCredits)
exports.updateCredits = async (req, res) => {
    try {
        const { id } = req.params;
        const { totalCredits } = req.body;

        if (typeof totalCredits !== 'number' || totalCredits < 0) {
            return res.status(400).json({ error: 'totalCredits يجب أن يكون رقم غير سالب' });
        }

        const student = await Student.findOne({ studentID: id });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        student.academicRecord = student.academicRecord || {};
        student.academicRecord.totalCredits = totalCredits;
        await student.save();

        // Notify Finance service to recalculate fees using the totalCredits
        try {
            await axios.post('http://af-backend:5002/api/finance/calculate-fees', {
                studentID: id,
                totalCredits
            });
        } catch (notifyErr) {
            // لا نفشل العملية إذا فشل الإشعار لنحافظ على تحديث الساعات
            console.warn('Failed to notify finance service:', notifyErr.message);
        }

        res.json({ message: 'Student credits updated', student });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/students/:id/performance
exports.getStudentPerformance = async (req, res) => {
    try {
        const student = await Student.findOne(
            { studentID: req.params.id },
            { academicRecord: 1, _id: 0 }
        );
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student.academicRecord);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/students/:id/financial-status
exports.getFinancialStatus = async (req, res) => {
    try {
        const student = await Student.findOne(
            { studentID: req.params.id },
            { financialStatus: 1, _id: 0 }
        );
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student.financialStatus);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/students
exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find(
            {},
            { studentID: 1, profile: 1, financialStatus: 1, _id: 0 }
        );
        res.json(students);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
