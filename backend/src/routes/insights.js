const express = require('express');
const { authRequired } = require('../lib/auth.js');
const { query } = require('../lib/db.js');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  const careers = await query('SELECT id, title, description, median_salary, demand_level FROM careers ORDER BY title');
  res.json({ careers });
});

router.get('/:title', authRequired, async (req, res) => {
  const title = req.params.title;
  const careers = await query(
    'SELECT id, title, description, median_salary, demand_level FROM careers WHERE title = ? LIMIT 1',
    [title]
  );
  if (!careers.length) {
    return res.status(404).json({ error: 'Not found' });
  }
  const career = careers[0];
  const skills = await query(
    `SELECT s.name, cs.weight
     FROM career_skills cs
     JOIN skills s ON s.id = cs.skill_id
     WHERE cs.career_id = ?`,
    [career.id]
  );
  res.json({ career, skills });
});

module.exports = router;
