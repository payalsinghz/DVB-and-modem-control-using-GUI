const SensorData = require('../models/Sensordata');

const predefinedAnswers = {
  modulator: 'A modulator converts digital signals to analog for transmission.',
  demodulator: 'A demodulator converts analog signals back to digital form.',
  radyne: 'The Radyne modem is used for high-speed satellite communication.'
};

exports.handleQuery = async (req, res) => {
  const question = req.body.question.toLowerCase();

  // 1. Answer hardware questions
  for (const key in predefinedAnswers) {
    if (question.includes(key)) {
      return res.json({ answer: predefinedAnswers[key] });
    }
  }

  // 2. Answer sensor data questions
  const dateMatch = question.match(/\d{4}-\d{2}-\d{2}/);  // e.g., "2025-06-23"
  if (dateMatch) {
    const date = dateMatch[0];
    const data = await SensorData.findOne({ date });

    if (data) {
      return res.json({
        answer: `On ${date}, the temperature was ${data.temperature}°C and humidity was ${data.humidity}%.`
      });
    } else {
      return res.json({ answer: `No sensor data found for ${date}.` });
    }
  }

  res.json({ answer: "Sorry, I didn't understand your question." });
};
