const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const dotenv = require('dotenv');
const { query } = require('../lib/db.js');

dotenv.config();

const router = express.Router();

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

router.post('/signup', async (req, res) => {
  try {
    const data = signupSchema.parse(req.body);
    const existing = await query('SELECT id FROM users WHERE email = ?', [data.email]);
    if (existing.length) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const hash = await bcrypt.hash(data.password, 10);
    const result = await query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [data.name, data.email, hash]
    );
    const userId = result.insertId;
    const token = jwt.sign({ id: userId, email: data.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: userId, name: data.name, email: data.email } });
  } catch (err) {
    res.status(400).json({ error: 'Invalid input' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    const users = await query('SELECT id, name, email, password_hash FROM users WHERE email = ?', [data.email]);
    if (!users.length) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const user = users[0];
    const ok = await bcrypt.compare(data.password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(400).json({ error: 'Invalid input' });
  }
});

module.exports = router;
