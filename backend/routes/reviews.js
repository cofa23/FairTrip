const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// POST /api/reviews - Submit a review
router.post('/', isAuthenticated, (req, res) => {
  const { service_id, rating, comment } = req.body;
  const user_id = req.session.user.id;

  if (!service_id || !rating || rating < 1 || rating > 5) {
    if (req.xhr) {
      return res.status(400).json({ error: 'Rating is required (1-5)' });
    }
    return res.redirect(`/service/${service_id}?review_error=invalid`);
  }

  try {
    db.prepare('INSERT INTO reviews (user_id, service_id, rating, comment) VALUES (?, ?, ?, ?)')
      .run(user_id, service_id, parseInt(rating), comment || '');
    res.redirect(`/service/${service_id}?review_success=true`);
  } catch (err) {
    console.error('Review error:', err);
    res.redirect(`/service/${service_id}?review_error=failed`);
  }
});

// POST /api/bookings/:id/cancel - Cancel a booking
router.post('/bookings/:id/cancel', isAuthenticated, (req, res) => {
  const bookingId = req.params.id;
  const userId = req.session.user.id;

  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?').get(bookingId, userId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return res.status(400).json({ error: 'Booking cannot be cancelled' });
    }

    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('cancelled', bookingId);
    res.redirect('/dashboard?cancelled=true');
  } catch (err) {
    console.error('Cancel error:', err);
    res.redirect('/dashboard?cancel_error=failed');
  }
});

module.exports = router;