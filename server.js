const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SECRET_KEY = 'mysecretkey';

// 🔹 Sample users with roles
const users = [
  { email: 'admin@example.com', password: '1234', role: 'admin' },
  { email: 'moderator@example.com', password: '1234', role: 'moderator' },
  { email: 'user@example.com', password: '1234', role: 'user' },
];

// 🟢 Login Route – issue JWT with role info
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
  res.json({ token, role: user.role });
});

// 🔐 Middleware to verify JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
}

// 🔒 Middleware for role-based access
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient role' });
    }
    next();
  };
}

// 🔸 Protected routes for different roles
app.get('/api/admin', verifyToken, authorizeRoles('admin'), (req, res) => {
  res.json({ message: `Welcome Admin: ${req.user.email}` });
});

app.get('/api/moderator', verifyToken, authorizeRoles('admin', 'moderator'), (req, res) => {
  res.json({ message: `Moderator area accessed by ${req.user.email}` });
});

app.get('/api/user', verifyToken, authorizeRoles('admin', 'moderator', 'user'), (req, res) => {
  res.json({ message: `User dashboard for ${req.user.email}` });
});

app.listen(5000, () => console.log('Server running on http://localhost:5000'));
