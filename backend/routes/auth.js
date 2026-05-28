const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');

// POST /auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(name, email, passwordHash, role || 'tourist');
    
    const user = { id: info.lastInsertRowid, name, email, role: role || 'tourist' };
    req.session.user = user;
    res.json({ message: 'User registered', user });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.json({ message: 'Logged in', user: req.session.user });
});

// GET /auth/logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

// GET /auth/me
router.get('/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

// POST /auth/login-view
router.post('/login-view', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.redirect('/login?error=invalid');
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.redirect('/login?error=invalid');
  }

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  
  res.redirect('/dashboard');
});

// POST /auth/register-view
router.post('/register-view', async (req, res) => {
  const { name, email, password, confirm_password, role } = req.body;
  
  if (!name || !email || !password || !role) {
    return res.redirect('/register?error=missing');
  }

  if (password !== confirm_password) {
    return res.redirect('/register?error=mismatch');
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(name, email, passwordHash, role);
    const userId = info.lastInsertRowid;
    
    // If registering as operator, auto-create operator profile
    if (role === 'operator') {
      db.prepare('INSERT INTO operators (user_id, business_name, description, location) VALUES (?, ?, ?, ?)')
        .run(userId, name + "'s Services", '', '');
    }
    
    req.session.user = { id: userId, name, email, role };
    
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Registration error:', err);
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.redirect('/register?error=exists');
    }
    res.redirect('/register?error=db_error');
  }
});

module.exports = router;
