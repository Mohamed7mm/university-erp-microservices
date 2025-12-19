const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        courseID: { type: String, required: true, unique: true },
        courseName: { type: String, required: true },
        creditHours: { type: Number, required: true },
        semester: { type: Number, required: true },
        year: { type: Number, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
