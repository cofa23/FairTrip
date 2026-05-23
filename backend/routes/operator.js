const express = require('express');
const router = express.Router();
const db = require('../db');
const { isOperator } = require('../middleware/auth');

// GET /api/operator/dashboard
router.get('/dashboard', isOperator, (req, res) => {
  const user_id = req.session.user.id;
  const operator = db.prepare('SELECT * FROM operators WHERE user_id = ?').get(user_id);
  
  if (!operator) {
    return res.status(404).json({ error: 'Operator profile not found' });
  }

  const services = db.prepare('SELECT * FROM services WHERE operator_id = ?').all(operator.id);
  const bookings = db.prepare(`
    SELECT b.*, s.name as service_name, u.name as customer_name 
    FROM bookings b 
    JOIN services s ON b.service_id = s.id 
    JOIN users u ON b.user_id = u.id
    WHERE s.operator_id = ?
    ORDER BY b.created_at DESC
  `).all(operator.id);

  res.json({ operator, services, bookings });
});

// POST /api/operator/services - Create/Update service
router.post('/services', isOperator, (req, res) => {
  const user_id = req.session.user.id;
  const operator = db.prepare('SELECT id FROM operators WHERE user_id = ?').get(user_id);
  
  const { id, type, name, description, price, duration_minutes, capacity, location, images } = req.body;

  if (id) {
    // Update
    db.prepare(`
      UPDATE services SET type=?, name=?, description=?, price=?, duration_minutes=?, capacity=?, location=?, images=?
      WHERE id=? AND operator_id=?
    `).run(type, name, description, price, duration_minutes, capacity, location, JSON.stringify(images), id, operator.id);
    res.json({ message: 'Service updated' });
  } else {
    // Create
    const info = db.prepare(`
      INSERT INTO services (operator_id, type, name, description, price, duration_minutes, capacity, location, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(operator.id, type, name, description, price, duration_minutes, capacity, location, JSON.stringify(images));
    res.json({ message: 'Service created', service_id: info.lastInsertRowid });
  }
});

module.exports = router;
