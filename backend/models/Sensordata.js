const mongoose = require('mongoose');

const SensorDataSchema = new mongoose.Schema({
  date: String,  // e.g., "2025-06-23"
  temperature: Number,
  humidity: Number
});

module.exports = mongoose.model('sensordatas', SensorDataSchema);
