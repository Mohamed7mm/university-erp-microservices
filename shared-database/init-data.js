db = db.getSiblingDB('university_erp_shared');

// Create collections with sample data
db.createCollection('students');
db.createCollection('courses');
db.createCollection('transactions');
db.createCollection('feestructure');

// Insert sample students
db.students.insertMany([
  {
    studentID: '1',
    profile: {
      name: 'Mohamed Ahmed',
      email: 'ahmed@university.edu',
      phone: '01001234567'
    },
    financialStatus: {
      paymentStatus: 'Pending',
      onHold: false,
      dueAmount: 2500
    },
    academicRecord: {
      courses: [],
      totalCredits: 0,
      gpa: 0
    },
    createdAt: new Date()
  },
  {
    studentID: '2',
    profile: {
      name: 'Shimaa Hassan',
      email: 'shimaa@university.edu',
      phone: '01101234567'
    },
    financialStatus: {
      paymentStatus: 'Paid',
      onHold: false,
      dueAmount: 0
    },
    academicRecord: {
      courses: [],
      totalCredits: 0,
      gpa: 3.8
    },
    createdAt: new Date()
  },
  {
    studentID: '3',
    profile: {
      name: 'Diaa Mohamed',
      email: 'diaa@university.edu',
      phone: '01201234567'
    },
    financialStatus: {
      paymentStatus: 'Paid',
      onHold: false,
      dueAmount: 0
    },
    academicRecord: {
      courses: [],
      totalCredits: 0,
      gpa: 3.5
    },
    createdAt: new Date()
  },
  {
    studentID: '4',
    profile: {
      name: 'Fatima Ali',
      email: 'fatima@university.edu',
      phone: '01301234567'
    },
    financialStatus: {
      paymentStatus: 'Pending',
      onHold: true,
      dueAmount: 5000
    },
    academicRecord: {
      courses: [],
      totalCredits: 0,
      gpa: 2.9
    },
    createdAt: new Date()
  },
  {
    studentID: '5',
    profile: {
      name: 'Noor Ibrahim',
      email: 'noor@university.edu',
      phone: '01401234567'
    },
    financialStatus: {
      paymentStatus: 'Paid',
      onHold: false,
      dueAmount: 0
    },
    academicRecord: {
      courses: [],
      totalCredits: 0,
      gpa: 4.0
    },
    createdAt: new Date()
  }
]);

// Insert sample courses
db.courses.insertMany([
  {
    courseID: 'CS101',
    courseName: 'Introduction to Computer Science',
    creditHours: 3,
    semester: 1,
    year: 2024,
    capacity: 50,
    enrolled: 0,
    instructor: { name: 'Dr. Ahmed El-Sayed', email: 'ahmed@university.edu' },
    isActive: true
  },
  {
    courseID: 'CS102',
    courseName: 'Data Structures',
    creditHours: 4,
    semester: 1,
    year: 2024,
    capacity: 40,
    enrolled: 0,
    instructor: { name: 'Dr. Fatima Hassan', email: 'fatima@university.edu' },
    isActive: true
  },
  {
    courseID: 'MATH101',
    courseName: 'Calculus I',
    creditHours: 4,
    semester: 1,
    year: 2024,
    capacity: 60,
    enrolled: 0,
    instructor: { name: 'Prof. Mohamed Ibrahim', email: 'mohamed@university.edu' },
    isActive: true
  },
  {
    courseID: 'MATH102',
    courseName: 'Linear Algebra',
    creditHours: 3,
    semester: 1,
    year: 2024,
    capacity: 50,
    enrolled: 0,
    instructor: { name: 'Prof. Noor Salim', email: 'noor@university.edu' },
    isActive: true
  },
  {
    courseID: 'ENG101',
    courseName: 'English Composition',
    creditHours: 2,
    semester: 1,
    year: 2024,
    capacity: 45,
    enrolled: 0,
    instructor: { name: 'Dr. Sara Ahmed', email: 'sara@university.edu' },
    isActive: true
  }
]);

// Insert fee structure
db.feestructure.insertMany([
  {
    semester: 1,
    year: 2024,
    perCreditHour: 500,
    semesterFees: 1000,
    labFees: 200,
    registrationFees: 500,
    serviceFees: 300,
    isActive: true,
    description: 'Standard 2024 Semester 1 Fee Structure'
  }
]);

// Create indexes for better query performance
db.students.createIndex({ studentID: 1 });
db.students.createIndex({ 'financialStatus.onHold': 1 });
db.courses.createIndex({ courseID: 1 });
db.transactions.createIndex({ studentID: 1 });
db.transactions.createIndex({ date: -1 });

console.log('✅ Database initialized successfully!');
console.log('📚 Sample data loaded:');
console.log('   - 5 Students');
console.log('   - 5 Courses');
console.log('   - Fee Structure for Semester 1, 2024');
console.log('   - Indexes created for optimal performance');
