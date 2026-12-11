const jwt = require('jsonwebtoken');

function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'tours-with-indika', audience: 'tours-with-indika-admin'
    });
    if (payload.role !== 'admin') throw new Error('Wrong role');
    req.adminId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: 'Admin login required.' });
  }
}

module.exports = requireAdmin;
