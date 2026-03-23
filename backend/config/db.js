const mongoose = require('mongoose');
require('dotenv').config();

const db = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vaultkey';

const connectDB = async () => {
    try {
        await mongoose.connect(db);
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
