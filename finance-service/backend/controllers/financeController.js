const Transaction = require('../models/Transaction');
const FeeStructure = require('../models/FeeStructure');
const mongoose = require('mongoose');

// نفس collection students في الشيرد DB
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

// POST /api/finance/calculate-fees
exports.calculateFees = async (req, res) => {
    try {
        const { studentID, totalCredits } = req.body;

        const fee = await FeeStructure.findOne({ isActive: true }).sort({
            createdAt: -1
        });
        if (!fee) return res.status(404).json({ error: 'Fee structure not found' });

        const tuition = totalCredits * fee.perCreditHour;
        const total =
            tuition +
            fee.semesterFees +
            (fee.labFees || 0) +
            (fee.registrationFees || 0) +
            (fee.serviceFees || 0);

        const student = await Student.findOne({ studentID });
        if (!student)
            return res.status(404).json({ error: 'Student not found in finance' });

        student.financialStatus.balance = total;
        student.financialStatus.due = total - (student.financialStatus.paid || 0);
        student.financialStatus.paymentStatus =
            student.financialStatus.due <= 0
                ? 'Paid'
                : student.financialStatus.paid > 0
                    ? 'PartiallyPaid'
                    : 'Pending';
        student.financialStatus.onHold = student.financialStatus.due > 0;

        await student.save();

        res.json({
            message: 'Fees calculated and student updated',
            total,
            financialStatus: student.financialStatus
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/finance/calculate-by-credits/:studentID
// حساب الرسوم بناءً على عدد الساعات المسجلة للطالب
exports.calculateFeesByCredits = async (req, res) => {
    try {
        const { studentID } = req.params;
        const CREDIT_HOUR_COST = 200; // 200 جنيه لكل ساعة معتمدة

        // جلب بيانات الطالب مع عدد الساعات
        const student = await Student.findOne({ studentID });
        if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });

        // حساب عدد الساعات
        const totalCredits = student.academicRecord?.totalCredits || 0;
        
        // التحقق من أن عدد الساعات > 0
        if (totalCredits <= 0) {
            return res.status(400).json({ 
                error: 'الطالب لم يسجل أي ساعات دراسية بعد',
                creditHours: totalCredits,
                fees: 0
            });
        }

        // حساب الرسوم
        const calculatedFees = totalCredits * CREDIT_HOUR_COST;
        const currentDue = student.financialStatus?.due || 0;
        const currentPaid = student.financialStatus?.paid || 0;

        res.json({
            message: 'تم حساب الرسوم بناءً على الساعات المسجلة',
            studentID: studentID,
            studentName: student.profile?.name,
            creditHours: totalCredits,
            pricePerHour: CREDIT_HOUR_COST,
            totalFees: calculatedFees,
            currentPaid: currentPaid,
            currentDue: currentDue,
            expectedDue: calculatedFees - currentPaid,
            currency: 'EGP',
            breakdown: {
                creditHours: totalCredits,
                multiply: 'X',
                pricePerHour: CREDIT_HOUR_COST,
                equals: calculatedFees
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// POST /api/finance/transactions
exports.recordPayment = async (req, res) => {
    try {
        const { studentID, amount, method, referenceNumber } = req.body;

        // ✓ التحقق 1: المبلغ أكبر من 0
        if (!amount || amount <= 0) {
            return res.status(400).json({ 
                error: 'المبلغ المدفوع يجب أن يكون أكبر من 0' 
            });
        }

        // ✓ التحقق 2: المبلغ عدد صحيح
        if (!Number.isInteger(amount)) {
            return res.status(400).json({ 
                error: 'المبلغ يجب أن يكون عدداً صحيحاً' 
            });
        }

        // ✓ التحقق 3: المبلغ لا يتجاوز الحد الأقصى
        if (amount > 100000) {
            return res.status(400).json({ 
                error: 'المبلغ يتجاوز الحد الأقصى المسموح (100,000 جنيه)' 
            });
        }

        const student = await Student.findOne({ studentID });
        if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });

        const expectedDue = student.financialStatus?.due || 0;
        
        // تحذير إذا كان المبلغ أقل من المستحق
        let warning = null;
        if (amount < expectedDue) {
            warning = `تحذير: المبلغ المدفوع (${amount}) أقل من المستحق (${expectedDue}). سيكون هناك رصيد متبقي.`;
        }
        
        // تحذير إذا كان المبلغ أكثر من المستحق
        let refund = null;
        if (amount > expectedDue && expectedDue > 0) {
            refund = amount - expectedDue;
            warning = `تحذير: المبلغ المدفوع (${amount}) أكثر من المستحق (${expectedDue}). سيتم استرجاع ${refund}.`;
        }

        const tx = await Transaction.create({
            studentID,
            amount,
            method,
            type: 'payment',
            referenceNumber
        });

        student.financialStatus.paid =
            (student.financialStatus.paid || 0) + amount;
        student.financialStatus.due =
            (student.financialStatus.balance || 0) -
            (student.financialStatus.paid || 0);
        student.financialStatus.paymentStatus =
            student.financialStatus.due <= 0
                ? 'Paid'
                : student.financialStatus.paid > 0
                    ? 'PartiallyPaid'
                    : 'Pending';
        student.financialStatus.onHold = student.financialStatus.due > 0;

        await student.save();

        res.status(201).json({ 
            message: 'تم تسجيل الدفع بنجاح', 
            transaction: tx, 
            financialStatus: student.financialStatus,
            warning: warning,
            refund: refund
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/finance/:id/balance
exports.getBalance = async (req, res) => {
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

// POST /api/finance/scholarships
exports.applyScholarship = async (req, res) => {
    try {
        const { studentID, amount } = req.body;

        const student = await Student.findOne({ studentID });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        student.financialStatus.balance =
            (student.financialStatus.balance || 0) - amount;
        if (student.financialStatus.balance < 0) student.financialStatus.balance = 0;

        student.financialStatus.due =
            student.financialStatus.balance - (student.financialStatus.paid || 0);
        student.financialStatus.paymentStatus =
            student.financialStatus.due <= 0
                ? 'Paid'
                : student.financialStatus.paid > 0
                    ? 'PartiallyPaid'
                    : 'Pending';
        student.financialStatus.onHold = student.financialStatus.due > 0;

        await student.save();

        res.json({
            message: 'Scholarship applied',
            financialStatus: student.financialStatus
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/finance/reports
exports.getReports = async (_req, res) => {
    try {
        const totalRevenueAgg = await Transaction.aggregate([
            { $match: { type: 'payment' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const totalRevenue = totalRevenueAgg[0]?.total || 0;
        const transactions = await Transaction.find().sort({ date: -1 }).limit(50);

        res.json({ totalRevenue, recentTransactions: transactions });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
