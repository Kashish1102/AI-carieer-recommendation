import { useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../lib/api.js';
import Card from '../components/Card.jsx';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Profile() {
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState({ educationLevel: '', interests: '' });
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('careerai_token');
    if (token) setAuthToken(token);

    api.get('/api/profile')
      .then((res) => setProfile(res.data.profile || { educationLevel: '', interests: '' }))
      .catch(() => {});

    api.get('/api/recommendations/history')
      .then((res) => setHistory(res.data.history || []))
      .catch(() => setMessage('Login required to view history.'));
  }, []);

  const summary = useMemo(() => {
    const counts = new Map();
    const scores = new Map();

    history.forEach((item) => {
      const payload = typeof item.payload === 'string' ? JSON.parse(item.payload || '{}') : item.payload || {};
      const top = payload.recommendations?.[0];
      if (!top) return;
      counts.set(top.title, (counts.get(top.title) || 0) + 1);
      scores.set(top.title, (scores.get(top.title) || 0) + (top.matchScore || 0));
    });

    const labels = Array.from(counts.keys());
    const values = labels.map((label) => counts.get(label) || 0);
    const avgScores = labels.map((label) => {
      const total = scores.get(label) || 0;
      return Math.round(total / (counts.get(label) || 1));
    });

    return { labels, values, avgScores };
  }, [history]);

  const saveProfile = async () => {
    setSaveMsg('');
    try {
      await api.put('/api/profile', profile);
      setSaveMsg('Profile saved.');
    } catch (err) {
      setSaveMsg('Failed to save profile.');
    }
  };

  const chartData = {
    labels: summary.labels,
    datasets: [
      {
        label: 'Top Recommendation Count',
        data: summary.values,
        backgroundColor: 'rgba(255, 92, 53, 0.7)'
      }
    ]
  };

  const scoreData = {
    labels: summary.labels,
    datasets: [
      {
        label: 'Avg Match Score',
        data: summary.avgScores,
        backgroundColor: 'rgba(79, 91, 213, 0.7)'
      }
    ]
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl">Your Dashboard</h2>
      {message && <p className="text-white/70">{message}</p>}

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Profile Settings">
          <div className="space-y-3">
            <select
              className="w-full rounded-xl bg-white/10 px-4 py-3"
              value={profile.educationLevel}
              onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
            >
              <option value="">Select education level</option>
              <option>High School</option>
              <option>Undergraduate</option>
              <option>Graduate</option>
              <option>Professional</option>
            </select>
            <input
              className="w-full rounded-xl bg-white/10 px-4 py-3"
              placeholder="Interests (comma separated)"
              value={profile.interests}
              onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
            />
            <button className="rounded-xl bg-ember px-4 py-2 font-semibold text-midnight" onClick={saveProfile}>
              Save Profile
            </button>
            {saveMsg && <p className="text-sm text-white/70">{saveMsg}</p>}
          </div>
        </Card>

        <Card title="Recommendation History">
          <div className="space-y-2 text-sm text-white/70">
            {history.map((item) => {
              const payload = typeof item.payload === 'string' ? JSON.parse(item.payload || '{}') : item.payload || {};
              return (
                <div key={item.id}>
                  <p>{new Date(item.created_at).toLocaleString()}</p>
                  <p>Top Recommendation: {payload.recommendations?.[0]?.title || 'N/A'}</p>
                  <p>Match Score: {payload.recommendations?.[0]?.matchScore || 0}%</p>
                </div>
              );
            })}
            {!history.length && <p>No recommendations yet.</p>}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Top Careers Over Time">
          {summary.labels.length ? <Bar data={chartData} /> : <p className="text-white/70">No data yet.</p>}
        </Card>
        <Card title="Average Match Scores">
          {summary.labels.length ? <Bar data={scoreData} /> : <p className="text-white/70">No data yet.</p>}
        </Card>
      </div>
    </div>
  );
}
