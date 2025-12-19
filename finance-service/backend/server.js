const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const financeRoutes = require('./routes/financeRoutes');

const app = express();
const PORT = process.env.PORT || 5002;
const MONGODB_URI =
    process.env.MONGODB_URI ||
    'mongodb://admin:password@mongodb:27017/university_erp_shared?authSource=admin';

// Middlewares
app.use(
    cors({
        origin: 'http://localhost:3002',
        credentials: true,
    })
);
app.use(express.json());

// MongoDB
mongoose
    .connect(MONGODB_URI)
    .then(() => console.log('✅ [AF] Connected to MongoDB'))
    .catch((err) =>
        console.error('❌ [AF] MongoDB connection error:', err.message)
    );

// Routes
app.use('/api/finance', financeRoutes);

// Health
app.get('/', (req, res) => {
    res.json({ status: 'OK', service: 'Finance Backend', port: PORT });
});

app.listen(PORT, () => {
    console.log(`🚀 [AF] Backend running on port ${PORT}`);
});
