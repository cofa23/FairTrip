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

module.exports = router;
