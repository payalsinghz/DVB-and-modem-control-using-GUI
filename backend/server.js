const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const SensorData = require('./models/Sensordata');
const path = require('path');
const deviceController = require('./controllers/deviceController');



const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.post('/control/:device/:action', deviceController.sendControlCommand);

mongoose.connect('mongodb://127.0.0.1:27017/chatbotDB')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

io.on('connection', (socket) => {
  console.log('✅ Client connected');

  socket.on('question', async (question) => {
    console.log('Received question:', question);
    const q = question.toLowerCase();

    // 1. Handle predefined hardware queries
    const predefinedAnswers = {
      modulator: 'A modulator converts digital signals into analog for transmission.',
      demodulator: 'A demodulator converts analog signals back to digital form.',
      radyne: 'The Radyne modem is used for high-speed satellite communication.'
    };

   for (const key in predefinedAnswers) {
  const pattern = new RegExp(`\\b${key}\\b`, 'i'); // whole word match, case-insensitive
  if (pattern.test(q)) {
    console.log('Matched keyword:', key);
    return socket.emit('answer', predefinedAnswers[key]);
  }
}


    // 2. Handle full date + time queries
    const dateMatch = q.match(/\d{4}-\d{2}-\d{2}/);
    const timeMatch = q.match(/\d{2}:\d{2}:\d{2}/);

    if (dateMatch && timeMatch) {
      const entry = await SensorData.findOne({ date: dateMatch[0], time: timeMatch[0] });
      if (entry) {
        return socket.emit(
          'answer',
          `On ${dateMatch[0]} at ${timeMatch[0]}, temperature was ${entry.temperature}°C and humidity was ${entry.humidity}%`
        );
      } else {
        return socket.emit('answer', `No data found for ${dateMatch[0]} at ${timeMatch[0]}.`);
      }
    }

    // 3. Handle date-only queries (average)
    if (dateMatch) {
      const data = await SensorData.find({ date: dateMatch[0] });
      if (data.length > 0) {
        const avgTemp = (data.reduce((s, r) => s + r.temperature, 0) / data.length).toFixed(2);
        const avgHum = (data.reduce((s, r) => s + r.humidity, 0) / data.length).toFixed(2);
        return socket.emit(
          'answer',
          `On ${dateMatch[0]}, avg temp: ${avgTemp}°C, humidity: ${avgHum}%`
        );
      } else {
        return socket.emit('answer', `No sensor data for ${dateMatch[0]}.`);
      }
    }

    // 4. If nothing matched
    socket.emit('answer', "Sorry, I didn't understand your question.");
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected');
  });
});

// Serve chatbot React frontend
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Serve static HTML dashboard
app.use('/dashboard', express.static(path.join(__dirname, '../html_drdo')));


server.listen(5000, () => console.log('Server running with WebSocket on port 5000'));
