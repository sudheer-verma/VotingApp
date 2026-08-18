require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/Users';

mongoose.connect(MONGO_URL);

const db = mongoose.connection;

db.on('connected',()=>{
    console.log('mongoose is connected');
})

db.on('error',(err)=>{
    console.log('mongoose connection error',err);
})

db.on('disconnected',()=>{
    console.log('mongoose is disconnected');
})

module.exports = db;