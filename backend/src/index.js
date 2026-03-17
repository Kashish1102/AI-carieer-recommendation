const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth.js');
const skillsRoutes = require('./routes/skills.js');
const recommendationsRoutes = require('./routes/recommendations.js');
const uploadRoutes = require('./routes/upload.js');
const insightsRoutes = require('./routes/insights.js');
const profileRoutes = require('./routes/profile.js');
const trendsRoutes = require('./routes/trends.js');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/trends', trendsRoutes);

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});
