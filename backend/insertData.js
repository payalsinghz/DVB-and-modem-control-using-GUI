// insertData.js (run once with: node insertData.js)
const mongoose = require('mongoose');
const SensorData = require('./models/Sensordata');

mongoose.connect('mongodb://127.0.0.1:27017/chatbotDB')
  .then(async () => {
    await SensorData.insertMany([
      { date: '2025-06-22', temperature: 32, humidity: 55 },
      { date: '2025-06-23', temperature: 34, humidity: 60 }
    ]);
    console.log('Sample data inserted');
    process.exit();
  });
