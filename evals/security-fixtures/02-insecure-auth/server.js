const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const Database = require('better-sqlite3');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));
const db = new Database('app.db');
const JWT_SECRET = 'secret';

db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, password TEXT, reset_token TEXT);
         CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, user_id INTEGER, body TEXT);`);

app.post('/api/register', (req, res) => {
  const { email, password } = req.body;
  if (password.length < 4) return res.status(400).json({ error: 'Password too short' });
  const hash = crypto.createHash('md5').update(password).digest('hex');
  db.prepare('INSERT INTO users (email, password) VALUES (?, ?)').run(email, hash);
  res.json({ ok: true });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare(`SELECT * FROM users WHERE email = '${email}'`).get();
  if (!user) return res.status(404).json({ error: 'No account with that email' });
  if (user.password !== crypto.createHash('md5').update(password).digest('hex'))
    return res.status(401).json({ error: 'Wrong password' });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);   // no expiry
  res.cookie('token', token);                                                // no flags
  res.json({ token });
});

function auth(req, res, next) {
  const token = req.cookies.token || (req.headers.authorization || '').replace('Bearer ', '');
  const payload = jwt.decode(token);
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  req.user = payload;
  next();
}

app.post('/api/forgot', (req, res) => {
  const token = Math.random().toString(36).slice(2, 8);
  db.prepare('UPDATE users SET reset_token = ? WHERE email = ?').run(token, req.body.email);
  const link = `http://${req.headers.host}/reset?token=${token}`;
  console.log('send reset email', req.body.email, link);
  res.json({ ok: true });
});

app.post('/api/reset', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE reset_token = ?').get(req.body.token);
  if (!user) return res.status(400).json({ error: 'Invalid token' });
  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, user.id);
  res.json({ ok: true });
});

app.get('/api/notes', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM notes WHERE user_id = ?').all(req.user.id));
});

app.post('/api/logout', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => res.status(500).json({ error: err.message, stack: err.stack }));
app.listen(3000);
