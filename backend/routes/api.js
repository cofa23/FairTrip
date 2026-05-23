const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/compare - Comparison API
router.get('/compare', (req, res) => {
  const { ids } = req.query; // Expecting comma separated IDs
  if (!ids) {
    return res.status(400).json({ error: 'No IDs provided' });
  }

  const idList = ids.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));
  if (idList.length === 0) {
    return res.status(400).json({ error: 'Invalid IDs' });
  }

  const placeholders = idList.map(() => '?').join(',');
  const services = db.prepare(`
    SELECT s.*, o.business_name, 
    (SELECT AVG(rating) FROM reviews WHERE service_id = s.id) as avg_rating,
    (SELECT COUNT(*) FROM reviews WHERE service_id = s.id) as review_count
    FROM services s 
    JOIN operators o ON s.operator_id = o.id 
    WHERE s.id IN (${placeholders})
  `).all(...idList);

  res.json(services);
});

module.exports = router;
