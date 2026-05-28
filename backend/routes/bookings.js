const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// POST /api/bookings - Create a booking
router.post('/', isAuthenticated, (req, res) => {
  const { service_id, booking_date, guests, notes } = req.body;
  const user_id = req.session.user.id;

  if (!service_id || !booking_date) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const service = db.prepare('SELECT price FROM services WHERE id = ?').get(service_id);
  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }

  const total_price = service.price * (guests || 1);

  try {
    const info = db.prepare('INSERT INTO bookings (user_id, service_id, booking_date, guests, total_price, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(user_id, service_id, booking_date, guests || 1, total_price, 'pending', notes);
    
    res.json({ message: 'Booking created', booking_id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/bookings - Get user bookings
router.get('/', isAuthenticated, (req, res) => {
  const user_id = req.session.user.id;
  const bookings = db.prepare(`
    SELECT b.*, s.name as service_name, o.business_name 
    FROM bookings b 
    JOIN services s ON b.service_id = s.id 
    JOIN operators o ON s.operator_id = o.id 
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC
  `).all(user_id);
  
  res.json(bookings);
});

// POST /api/bookings/:id/cancel - Cancel a booking
router.post('/:id/cancel', isAuthenticated, (req, res) => {
  const user_id = req.session.user.id;
  const bookingId = req.params.id;

  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?').get(bookingId, user_id);
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ error: 'Cannot cancel a completed booking' });
    }

    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('cancelled', bookingId);
    res.json({ message: 'Booking cancelled successfully', booking_id: bookingId });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
