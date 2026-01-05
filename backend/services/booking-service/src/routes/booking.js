const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const mqttClient = require('../mqtt/client');

// In-memory storage (for POC)
const bookings = new Map();

// Create a new booking
router.post('/create', async (req, res) => {
  try {
    const { memberId, serviceType, date, details } = req.body;

    if (!memberId || !serviceType || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const bookingId = `B${Date.now()}-${uuidv4().slice(0, 8)}`;
    const booking = {
      id: bookingId,
      memberId,
      serviceType,
      date,
      details: details || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    bookings.set(bookingId, booking);

    // Publish event to MQTT
    mqttClient.publish('booking/created', {
      bookingId,
      memberId,
      serviceType,
      date,
      timestamp: new Date().toISOString()
    });

    console.log(`Booking ${bookingId} created successfully`);
    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get booking by ID
router.get('/:id', (req, res) => {
  const booking = bookings.get(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  res.json(booking);
});

// List all bookings
router.get('/', (req, res) => {
  const allBookings = Array.from(bookings.values());
  res.json(allBookings);
});

// Update booking status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const booking = bookings.get(req.params.id);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.status = status;
  booking.updatedAt = new Date().toISOString();
  bookings.set(req.params.id, booking);

  // Publish event to MQTT
  mqttClient.publish('booking/status-updated', {
    bookingId: req.params.id,
    status,
    timestamp: new Date().toISOString()
  });

  res.json(booking);
});

// Cancel booking
router.delete('/:id', (req, res) => {
  const booking = bookings.get(req.params.id);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.status = 'cancelled';
  booking.updatedAt = new Date().toISOString();

  // Publish event to MQTT
  mqttClient.publish('booking/cancelled', {
    bookingId: req.params.id,
    timestamp: new Date().toISOString()
  });

  res.json({ message: 'Booking cancelled', booking });
});

module.exports = router;
