const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        studentID: { type: String, required: true },
        amount: { type: Number, required: true },
        date: { type: Date, default: Date.now },
        method: { type: String, enum: ['cash', 'card', 'bank'], default: 'cash' },
        type: { type: String, enum: ['payment', 'refund'], default: 'payment' },
        referenceNumber: { type: String }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
