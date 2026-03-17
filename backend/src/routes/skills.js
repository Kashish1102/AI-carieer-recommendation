const express = require('express');
const { z } = require('zod');
const { authRequired } = require('../lib/auth.js');
const { query } = require('../lib/db.js');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  const skills = await query('SELECT id, name FROM skills ORDER BY name');
  res.json({ skills });
});

const skillInputSchema = z.object({
  skills: z.array(z.string().min(1)).min(1),
  source: z.enum(['manual', 'resume']).default('manual')
});

router.post('/user', authRequired, async (req, res) => {
  try {
    const data = skillInputSchema.parse(req.body);
    const userId = req.user.id;

    for (const skillName of data.skills) {
      await query('INSERT OR IGNORE INTO skills (name) VALUES (?)', [skillName]);
      const rows = await query('SELECT id FROM skills WHERE name = ?', [skillName]);
      const skillId = rows[0].id;
      await query(
        'INSERT INTO user_skills (user_id, skill_id, source) VALUES (?, ?, ?)',
        [userId, skillId, data.source]
      );
    }

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Invalid input' });
  }
});

router.get('/user', authRequired, async (req, res) => {
  const userId = req.user.id;
  const skills = await query(
    `SELECT s.id, s.name, us.source
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id = ?
     ORDER BY s.name`,
    [userId]
  );
  res.json({ skills });
});

module.exports = router;
