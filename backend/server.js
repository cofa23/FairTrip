const express = require('express');
const session = require('express-session');
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const bookingRoutes = require('./routes/bookings');
const operatorRoutes = require('./routes/operator');
const apiRoutes = require('./routes/api');
const reviewRoutes = require('./routes/reviews');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: 'fairtrip-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true if using HTTPS
}));

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/operator', operatorRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api', apiRoutes);

// Page Routes
app.get('/', (req, res) => {
  const db = require('./db');
  try {
    const featured = db.prepare(`
      SELECT s.*, o.business_name,
      (SELECT AVG(rating) FROM reviews WHERE service_id = s.id) as avg_rating,
      (SELECT COUNT(*) FROM reviews WHERE service_id = s.id) as review_count
      FROM services s JOIN operators o ON s.operator_id = o.id WHERE s.featured = 1
    `).all();
    res.render('index', { user: req.session.user, featured });
  } catch (err) {
    res.render('index', { user: req.session.user, featured: [] });
  }
});

app.get('/login', (req, res) => {
  res.render('login', { user: req.session.user || null, error: req.query.error });
});

app.get('/register', (req, res) => {
  res.render('register', { user: req.session.user || null, error: req.query.error });
});

// Search Results Page
app.get('/search', (req, res) => {
  const db = require('./db');
  const { type, location, min_price, max_price, min_rating, sort } = req.query;
  
  try {
    let query = `
      SELECT s.*, o.business_name,
      (SELECT AVG(rating) FROM reviews WHERE service_id = s.id) as avg_rating,
      (SELECT COUNT(*) FROM reviews WHERE service_id = s.id) as review_count
      FROM services s JOIN operators o ON s.operator_id = o.id WHERE 1=1
    `;
    const params = [];

    if (type && type !== '') {
      query += ' AND s.type = ?';
      params.push(type);
    }
    if (location && location.trim()) {
      query += ' AND s.location LIKE ?';
      params.push(`%${location.trim()}%`);
    }
    if (min_price) {
      query += ' AND s.price >= ?';
      params.push(parseFloat(min_price));
    }
    if (max_price) {
      query += ' AND s.price <= ?';
      params.push(parseFloat(max_price));
    }

    if (sort === 'price_asc') {
      query += ' ORDER BY s.price ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY s.price DESC';
    } else if (sort === 'rating') {
      query += ' ORDER BY avg_rating DESC';
    } else if (sort === 'duration') {
      query += ' ORDER BY s.duration_minutes ASC';
    } else {
      query += ' ORDER BY s.featured DESC, s.created_at DESC';
    }

    const services = db.prepare(query).all(...params);
    
    // Filter by min_rating in JS since it's a computed column
    let filtered = services;
    if (min_rating) {
      const minR = parseFloat(min_rating);
      filtered = services.filter(s => (s.avg_rating || 0) >= minR);
    }

    res.render('search', { user: req.session.user || null, services: filtered, query: req.query });
  } catch (err) {
    console.error('Search error:', err);
    res.render('search', { user: req.session.user || null, services: [], query: req.query });
  }
});

// Service Detail Page
app.get('/service/:id', (req, res) => {
  const db = require('./db');
  try {
    const service = db.prepare(`
      SELECT s.*, o.business_name, o.location as operator_location, o.phone, o.description as operator_description
      FROM services s JOIN operators o ON s.operator_id = o.id WHERE s.id = ?
    `).get(req.params.id);

    if (!service) {
      return res.status(404).render('service', { 
        user: req.session.user || null, 
        service: null,
        error: 'Service not found' 
      });
    }

    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.service_id = ?
    `).all(req.params.id);

    const avgRating = db.prepare('SELECT AVG(rating) as avg FROM reviews WHERE service_id = ?').get(req.params.id);

    res.render('service', {
      user: req.session.user || null,
      service: {
        ...service,
        reviews,
        avg_rating: avgRating ? Math.round(avgRating.avg * 2) / 2 : 0,
        review_count: reviews.length,
        operator: {
          business_name: service.business_name,
          location: service.operator_location,
          phone: service.phone,
          description: service.operator_description
        }
      }
    });
  } catch (err) {
    console.error('Service detail error:', err);
    res.render('service', { user: req.session.user || null, service: null, error: 'Error loading service' });
  }
});

// Booking Page
app.get('/booking', (req, res) => {
  const db = require('./db');
  const { service_id, confirmed, id: booking_id, error } = req.query;
  
  if (service_id) {
    try {
      const service = db.prepare('SELECT s.*, o.business_name FROM services s JOIN operators o ON s.operator_id = o.id WHERE s.id = ?').get(service_id);
      if (service) {
        return res.render('booking', { user: req.session.user || null, service, confirmed: confirmed === 'true', booking_id: booking_id || null, error: error || null });
      }
    } catch (err) {
      console.error('Booking page error:', err);
    }
  }
  
  res.render('booking', { user: req.session.user || null, service: null, confirmed: confirmed === 'true', booking_id: booking_id || null, error: error || null });
});

// POST Booking - Create from form submission
app.post('/booking', (req, res) => {
  const db = require('./db');
  const { service_id, booking_date, guests, notes } = req.body;
  
  if (!service_id || !booking_date) {
    return res.redirect('/booking?error=missing_fields');
  }

  try {
    const service = db.prepare('SELECT price FROM services WHERE id = ?').get(service_id);
    if (!service) {
      return res.redirect('/booking?error=service_not_found');
    }

    const total_price = service.price * (guests || 1);
    
    if (req.session.user) {
      const info = db.prepare('INSERT INTO bookings (user_id, service_id, booking_date, guests, total_price, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(req.session.user.id, service_id, booking_date, guests || 1, total_price, 'pending', notes);
      res.redirect(`/booking?confirmed=true&id=${info.lastInsertRowid}`);
    } else {
      res.redirect('/login');
    }
  } catch (err) {
    console.error('Booking error:', err);
    res.redirect('/booking?error=booking_failed');
  }
});

// Dashboard (for operators)
app.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  
  const db = require('./db');
  const user_id = req.session.user.id;
  const { cancelled, cancel_error } = req.query;
  
  try {
    const operator = db.prepare('SELECT * FROM operators WHERE user_id = ?').get(user_id);
    
    if (!operator) {
      // User is not an operator, show tourist dashboard view
      const bookings = db.prepare(`
        SELECT b.*, s.name as service_name, o.business_name 
        FROM bookings b 
        JOIN services s ON b.service_id = s.id 
        JOIN operators o ON s.operator_id = o.id 
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC
      `).all(user_id);
      
      return res.render('dashboard', { user: req.session.user, operator: null, services: [], bookings, touristView: true, cancelled: cancelled === 'true', cancel_error: cancel_error || null });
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

    res.render('dashboard', { user: req.session.user, operator, services, bookings, touristView: false, cancelled: cancelled === 'true', cancel_error: cancel_error || null });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.render('dashboard', { user: req.session.user, operator: null, services: [], bookings: [], touristView: false, cancelled: false, cancel_error: null });
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// Error handling
app.use((req, res) => {
  res.status(404).render('404', { user: req.session.user || null, title: 'Page Not Found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`FairTrip Backend listening on http://0.0.0.0:${PORT}`);
});
