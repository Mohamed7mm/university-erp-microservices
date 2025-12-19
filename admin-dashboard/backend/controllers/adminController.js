const mongoose = require('mongoose');

// ربط بنفس collections الموجودة في الشيرد DB
const Student =
    mongoose.connection.models.Student ||
    mongoose.model(
        'Student',
        new mongoose.Schema(
            {
                studentID: String,
                financialStatus: {
                    balance: Number,
                    paid: Number,
                    due: Number,
                    onHold: Boolean,
                    paymentStatus: String
                }
            },
            { strict: false }
        ),
        'students'
    );

const Transaction =
    mongoose.connection.models.Transaction ||
    mongoose.model(
        'Transaction',
        new mongoose.Schema({}, { strict: false }),
        'transactions'
    );

// GET /api/admin/dashboard
exports.getDashboard = async (_req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        const studentsOnHold = await Student.countDocuments({
            'financialStatus.onHold': true
        });

        const revenueAgg = await Transaction.aggregate([
            { $match: { type: 'payment' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalRevenue = revenueAgg[0]?.total || 0;

        res.json({
            totalStudents,
            studentsOnHold,
            totalRevenue
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/admin/reports
exports.getReports = async (_req, res) => {
    try {
        const recentTransactions = await Transaction.find()
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ recentTransactions });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// POST /api/admin/fees/update
exports.updateFees = async (req, res) => {
    try {
        const FeeStructure =
            mongoose.connection.models.FeeStructure ||
            mongoose.model(
                'FeeStructure',
                new mongoose.Schema({}, { strict: false }),
                'feestructure'
            );

        const fee = await FeeStructure.create(req.body);
        res.status(201).json({ message: 'Fee structure updated', fee });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/admin/students/hold
exports.getStudentsOnHold = async (_req, res) => {
    try {
        const students = await Student.find(
            { 'financialStatus.onHold': true },
            { studentID: 1, profile: 1, financialStatus: 1, _id: 0 }
        );
        res.json(students);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
