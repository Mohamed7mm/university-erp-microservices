const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
    {
        studentID: { type: String, required: true, unique: true },
        profile: {
            name: { type: String, required: true },
            email: { type: String, required: true },
            phone: { type: String },
        },
        academicRecord: {
            courses: [{ type: String }], // array of courseID
            status: { type: String, default: 'Active' }, // Active, Graduated, Suspended
            semester: { type: Number, default: 1 },
            totalCredits: { type: Number, default: 0 },
        },
        financialStatus: {
            balance: { type: Number, default: 0 }, // total fees
            paid: { type: Number, default: 0 },    // total paid
            due: { type: Number, default: 0 },     // remaining
            onHold: { type: Boolean, default: false },
            paymentStatus: {
                type: String,
                default: 'Pending', // Pending, PartiallyPaid, Paid
            },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
