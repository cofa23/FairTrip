const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/services - Main listing and featured
router.get('/', (req, res) => {
  const featured = db.prepare('SELECT s.*, o.business_name FROM services s JOIN operators o ON s.operator_id = o.id WHERE featured = 1').all();
  const categories = db.prepare('SELECT * FROM categories').all();
  res.json({ featured, categories });
});

// GET /api/services/search - Search and comparison
router.get('/search', (req, res) => {
  const { type, location, minPrice, maxPrice, sort } = req.query;
  
  let query = 'SELECT s.*, o.business_name FROM services s JOIN operators o ON s.operator_id = o.id WHERE 1=1';
  const params = [];

  if (type) {
    query += ' AND s.type = ?';
    params.push(type);
  }
  if (location) {
    query += ' AND s.location LIKE ?';
    params.push(`%${location}%`);
  }
  if (minPrice) {
    query += ' AND s.price >= ?';
    params.push(minPrice);
  }
  if (maxPrice) {
    query += ' AND s.price <= ?';
    params.push(maxPrice);
  }

  if (sort === 'price_asc') {
    query += ' ORDER BY s.price ASC';
  } else if (sort === 'price_desc') {
    query += ' ORDER BY s.price DESC';
  } else {
    query += ' ORDER BY s.created_at DESC';
  }

  const results = db.prepare(query).all(...params);
  res.json(results);
});

// GET /api/services/:id - Detail
router.get('/:id', (req, res) => {
  const service = db.prepare('SELECT s.*, o.business_name, o.description as operator_description FROM services s JOIN operators o ON s.operator_id = o.id WHERE s.id = ?').get(req.params.id);
  
  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }

  const reviews = db.prepare('SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE service_id = ?').all(req.params.id);
  
  res.json({ ...service, reviews });
});

module.exports = router;
