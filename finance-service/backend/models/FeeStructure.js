const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema(
    {
        semester: { type: Number, required: true },
        year: { type: Number, required: true },
        perCreditHour: { type: Number, required: true },
        semesterFees: { type: Number, required: true },
        labFees: { type: Number, default: 0 },
        registrationFees: { type: Number, default: 0 },
        serviceFees: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
        description: { type: String }
    },
    { timestamps: true }
);

module.exports = mongoose.model('FeeStructure', feeStructureSchema);
