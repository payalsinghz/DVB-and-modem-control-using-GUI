const mongoose = require('mongoose');
const fs = require('fs');

// 1. Define MongoDB model
const sensorSchema = new mongoose.Schema({
  date: String,
  time: String,
  temperature: Number,
  humidity: Number
});
const sensorDatas = mongoose.model('sensorDatas', sensorSchema);

// 2. Connect to local MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/chatbotDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log("MongoDB connected");
  loadData();
});

// 3. Extract INSERT lines from .sql
function loadData() {
  const sql = fs.readFileSync('./readings.sql', 'utf8');
  const insertLines = sql.match(/INSERT INTO `readings` .*?VALUES\s*(.*);/s);
  
  if (!insertLines) return console.error("No INSERT lines found!");

  const values = insertLines[1]
    .split('),')
    .map(line => line.replace(/[\(\);]/g, '').trim());

  const documents = values.map(row => {
    const parts = row.split(',').map(x => x.trim().replace(/^'|'$/g, ''));
    return {
      date: parts[1],
      time: parts[2],
      temperature: parseFloat(parts[3]),
      humidity: parseFloat(parts[4])
    };
  });

  sensorDatas.insertMany(documents)
    .then(() => {
      console.log("Data inserted into MongoDB");
      process.exit();
    })
    .catch(err => console.error(err));
}
