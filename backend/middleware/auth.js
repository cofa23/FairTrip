module.exports = {
  isAuthenticated: (req, res, next) => {
    if (req.session.user) {
      return next();
    }
    if (req.xhr || req.path.startsWith('/api')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    res.redirect('/login');
  },

  isOperator: (req, res, next) => {
    if (req.session.user && (req.session.user.role === 'operator' || req.session.user.role === 'admin')) {
      return next();
    }
    if (req.xhr || req.path.startsWith('/api')) {
      return res.status(403).json({ error: 'Forbidden: Operator access required' });
    }
    res.status(403).send('Forbidden');
  },

  isAdmin: (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    if (req.xhr || req.path.startsWith('/api')) {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }
    res.status(403).send('Forbidden');
  }
};
