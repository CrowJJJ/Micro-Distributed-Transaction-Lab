const express = require('express');
const mqttClient = require('./mqtt/client');
const bookingRoutes = require('./routes/booking');
require('dotenv').config();

const app = express();
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'booking-service'
  });
});

// Routes
app.use('/api/bookings', bookingRoutes);

// Connect to MQTT broker
const mqttBroker = process.env.MQTT_BROKER || 'mqtt://localhost:1883';
mqttClient.connect(mqttBroker);

// Subscribe to relevant topics
mqttClient.subscribe('booking/#');

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`Booking Service running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  mqttClient.disconnect();
  process.exit(0);
});
