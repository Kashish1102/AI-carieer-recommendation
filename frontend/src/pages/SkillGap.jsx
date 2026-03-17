import { useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../lib/api.js';
import Card from '../components/Card.jsx';

export default function SkillGap() {
  const [recs, setRecs] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('careerai_token');
    if (token) setAuthToken(token);
    api.get('/api/recommendations/latest')
      .then((res) => setRecs(res.data.recommendations || []))
      .catch(() => setMessage('Generate recommendations first.'));
  }, []);

  const gaps = useMemo(() => {
    const counter = new Map();
    recs.forEach((rec) => {
      const missing = Array.isArray(rec.missing_skills)
        ? rec.missing_skills
        : rec.missing_skills
        ? JSON.parse(rec.missing_skills)
        : [];
      missing.forEach((skill) => {
        counter.set(skill, (counter.get(skill) || 0) + 1);
      });
    });
    return Array.from(counter.entries()).sort((a, b) => b[1] - a[1]);
  }, [recs]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl">Skill Gap Analysis</h2>
      {message && <p className="text-white/70">{message}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Top Missing Skills">
          <ul className="space-y-2 text-sm text-white/70">
            {gaps.map(([skill, count]) => (
              <li key={skill}>{skill} (appears in {count} recommendations)</li>
            ))}
            {!gaps.length && <li>No gaps yet.</li>}
          </ul>
        </Card>
        <Card title="Latest Recommendations">
          <ul className="space-y-2 text-sm text-white/70">
            {recs.map((rec) => (
              <li key={rec.id}>{rec.title} - {rec.match_score}%</li>
            ))}
            {!recs.length && <li>No recommendations yet.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
