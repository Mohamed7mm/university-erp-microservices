const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5003;
const MONGODB_URI =
    process.env.MONGODB_URI ||
    'mongodb://admin:password@mongodb:27017/university_erp_shared?authSource=admin';

app.use(
    cors({
        origin: 'http://localhost:3003',
        credentials: true
    })
);
app.use(express.json());

mongoose
    .connect(MONGODB_URI)
    .then(() => console.log('✅ [ADMIN] Connected to MongoDB'))
    .catch((err) =>
        console.error('❌ [ADMIN] MongoDB connection error:', err.message)
    );

app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.json({ status: 'OK', service: 'Admin Backend', port: PORT });
});

app.listen(PORT, () => {
    console.log(`🚀 [ADMIN] Backend running on port ${PORT}`);
});
