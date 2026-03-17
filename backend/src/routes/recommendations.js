const express = require('express');
const axios = require('axios');
const { z } = require('zod');
const { authRequired } = require('../lib/auth.js');
const { query } = require('../lib/db.js');
const { cacheGet, cacheSet } = require('../lib/cache.js');
const dotenv = require('dotenv');

dotenv.config();

const router = express.Router();

const recommendSchema = z.object({
  skills: z.array(z.string()).optional(),
  educationLevel: z.string().optional(),
  interests: z.array(z.string()).optional(),
  resumeText: z.string().optional()
});

router.post('/generate', authRequired, async (req, res) => {
  try {
    const data = recommendSchema.parse(req.body);
    const userId = req.user.id;

    let profile = { educationLevel: '', interests: '' };
    try {
      const profileRows = await query(
        'SELECT education_level, interests FROM user_profiles WHERE user_id = ? LIMIT 1',
        [userId]
      );
      if (profileRows.length) {
        profile = {
          educationLevel: profileRows[0].education_level || '',
          interests: profileRows[0].interests || ''
        };
      }
    } catch (err) {
      // ignore profile lookup errors
    }

    const userSkillsRows = await query(
      `SELECT s.name FROM user_skills us
       JOIN skills s ON s.id = us.skill_id
       WHERE us.user_id = ?`,
      [userId]
    );
    const dbSkills = userSkillsRows.map(r => r.name);
    const mergedSkills = Array.from(new Set([...(data.skills || []), ...dbSkills]));

    const cacheKey = `rec:${userId}:${mergedSkills.sort().join('|')}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    const interests = (data.interests && data.interests.length)
      ? data.interests
      : profile.interests
        ? profile.interests.split(',').map(s => s.trim()).filter(Boolean)
        : [];

    const aiResponse = await axios.post(`${aiUrl}/recommend`, {
      skills: mergedSkills,
      educationLevel: data.educationLevel || profile.educationLevel,
      interests,
      resumeText: data.resumeText
    });

    const payload = aiResponse.data;

    for (const rec of payload.recommendations || []) {
      const careerRows = await query('SELECT id FROM careers WHERE title = ?', [rec.title]);
      if (careerRows.length) {
        await query(
          'INSERT INTO recommendations (user_id, career_id, match_score, missing_skills, learning_path) VALUES (?, ?, ?, ?, ?)',
          [userId, careerRows[0].id, rec.matchScore, JSON.stringify(rec.missingSkills || []), JSON.stringify(rec.learningPath || [])]
        );
      }
    }

    await query('INSERT INTO recommendation_history (user_id, payload) VALUES (?, ?)', [userId, JSON.stringify(payload)]);

    cacheSet(cacheKey, payload, 3600);

    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Failed to generate recommendations' });
  }
});

router.get('/history', authRequired, async (req, res) => {
  const userId = req.user.id;
  const rows = await query(
    'SELECT id, payload, created_at FROM recommendation_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    [userId]
  );
  res.json({ history: rows });
});

router.get('/latest', authRequired, async (req, res) => {
  const userId = req.user.id;
  const rows = await query(
    `SELECT r.id, c.title, r.match_score, r.missing_skills, r.learning_path, r.created_at
     FROM recommendations r
     JOIN careers c ON c.id = r.career_id
     WHERE r.user_id = ?
     ORDER BY r.created_at DESC LIMIT 10`,
    [userId]
  );
  res.json({ recommendations: rows });
});

module.exports = router;
