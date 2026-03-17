import { useEffect, useState } from 'react';
import api, { setAuthToken } from '../lib/api.js';
import Card from '../components/Card.jsx';

export default function Insights() {
  const [careers, setCareers] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('careerai_token');
    if (token) setAuthToken(token);
    api.get('/api/insights')
      .then((res) => setCareers(res.data.careers || []))
      .catch(() => setMessage('Login required to view insights.'));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl">Career Insights</h2>
      {message && <p className="text-white/70">{message}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        {careers.map((career) => (
          <Card key={career.id} title={career.title}>
            <p className="text-sm text-white/70">{career.description}</p>
            <div className="mt-3 flex gap-4 text-sm">
              <span>Median Salary: ${career.median_salary}</span>
              <span>Demand: {career.demand_level}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
