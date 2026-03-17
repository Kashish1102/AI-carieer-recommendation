const express = require('express');
const { query } = require('../lib/db.js');

const router = express.Router();

router.get('/', async (req, res) => {
  const rows = await query(
    `SELECT role, soc_code, growth_percent, median_pay, projection_period, source, updated_at
     FROM job_trends
     ORDER BY growth_percent DESC`
  );
  res.json({ trends: rows });
});

module.exports = router;
