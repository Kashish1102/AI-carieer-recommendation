const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const dotenv = require('dotenv');
const { authRequired } = require('../lib/auth.js');
const { query } = require('../lib/db.js');

dotenv.config();

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/resume', authRequired, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const form = new FormData();
    form.append('file', req.file.buffer, req.file.originalname);

    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    const aiResponse = await axios.post(`${aiUrl}/extract-skills`, form, {
      headers: form.getHeaders()
    });

    const skills = aiResponse.data.skills || [];
    const userId = req.user.id;

    for (const skillName of skills) {
      await query('INSERT OR IGNORE INTO skills (name) VALUES (?)', [skillName]);
      const rows = await query('SELECT id FROM skills WHERE name = ?', [skillName]);
      const skillId = rows[0].id;
      await query(
        'INSERT INTO user_skills (user_id, skill_id, source) VALUES (?, ?, ?)',
        [userId, skillId, 'resume']
      );
    }

    res.json({ skills });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Failed to process resume' });
  }
});

module.exports = router;
