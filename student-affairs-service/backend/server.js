const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI =
    process.env.MONGODB_URI ||
    'mongodb://admin:password@mongodb:27017/university_erp_shared?authSource=admin';

// Middlewares
app.use(
    cors({
        origin: 'http://localhost:3001',
        credentials: true,
    })
);
app.use(express.json());

// MongoDB connection
mongoose
    .connect(MONGODB_URI)
    .then(() => console.log('✅ [SA] Connected to MongoDB'))
    .catch((err) =>
        console.error('❌ [SA] MongoDB connection error:', err.message)
    );

// Routes
app.use('/api', studentRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'OK', service: 'Student Affairs Backend', port: PORT });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 [SA] Backend running on port ${PORT}`);
});
