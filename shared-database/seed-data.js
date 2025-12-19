const mongoose = require('mongoose');

// Connection URI
const MONGODB_URI = 'mongodb://admin:password123@localhost:27017/university_erp_shared?authSource=admin';

// Define schemas
const studentSchema = new mongoose.Schema({
    studentID: String,
    profile: { name: String, email: String, phone: String },
    financialStatus: { paymentStatus: String, onHold: Boolean },
    academicRecord: { courses: Array, totalCredits: Number },
}, { collection: 'students' });

const courseSchema = new mongoose.Schema({
    courseID: String,
    courseName: String,
    creditHours: Number,
    semester: Number,
    year: Number,
    capacity: Number,
    enrolled: Number,
    instructor: { name: String, email: String },
    isActive: Boolean,
}, { collection: 'courses' });

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        seedData();
    })
    .catch(err => {
        console.error('❌ Connection error:', err);
        process.exit(1);
    });

async function seedData() {
    try {
        const Student = mongoose.model('Student', studentSchema);
        const Course = mongoose.model('Course', courseSchema);

        // Sample students
        const sampleStudents = [
            { studentID: '1', profile: { name: 'Mohamed', email: 'ahmed@uni.edu', phone: '01001234567' }, financialStatus: { paymentStatus: 'Pending', onHold: false } },
            { studentID: '2', profile: { name: 'Shimaa', email: 'shimaa@uni.edu', phone: '01101234567' }, financialStatus: { paymentStatus: 'Paid', onHold: false } },
            { studentID: '3', profile: { name: 'Diaa', email: 'diaa@uni.edu', phone: '01201234567' }, financialStatus: { paymentStatus: 'Paid', onHold: false } },
        ];

        // Clear old data
        await Student.deleteMany({});
        await Course.deleteMany({});

        // Insert students
        await Student.insertMany(sampleStudents);
        console.log('✅ Students inserted:', sampleStudents.length);

        // Courses already exist from init-data.js
        const courseCount = await Course.countDocuments();
        console.log('✅ Courses in database:', courseCount);

        console.log('\n📊 Database seeded successfully!');
        mongoose.connection.close();
    } catch (err) {
        console.error('❌ Error seeding data:', err);
        mongoose.connection.close();
        process.exit(1);
    }
}
