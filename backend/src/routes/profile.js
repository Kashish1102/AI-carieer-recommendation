const express = require('express');
const { z } = require('zod');
const { authRequired } = require('../lib/auth.js');
const { query } = require('../lib/db.js');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  const userId = req.user.id;
  const rows = await query(
    'SELECT education_level, interests FROM user_profiles WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!rows.length) {
    return res.json({ profile: { educationLevel: '', interests: '' } });
  }
  const profile = rows[0];
  res.json({ profile: { educationLevel: profile.education_level || '', interests: profile.interests || '' } });
});

const profileSchema = z.object({
  educationLevel: z.string().optional(),
  interests: z.string().optional()
});

router.put('/', authRequired, async (req, res) => {
  try {
    const data = profileSchema.parse(req.body);
    const userId = req.user.id;

    const existing = await query('SELECT id FROM user_profiles WHERE user_id = ? LIMIT 1', [userId]);
    if (existing.length) {
      await query(
        'UPDATE user_profiles SET education_level = ?, interests = ? WHERE user_id = ?',
        [data.educationLevel || '', data.interests || '', userId]
      );
    } else {
      await query(
        'INSERT INTO user_profiles (user_id, education_level, interests) VALUES (?, ?, ?)',
        [userId, data.educationLevel || '', data.interests || '']
      );
    }

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Invalid input' });
  }
});

module.exports = router;
