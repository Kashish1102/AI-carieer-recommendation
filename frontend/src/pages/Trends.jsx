import { useEffect, useState } from 'react';
import api from '../lib/api.js';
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

export default function Trends() {
  const [trends, setTrends] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/api/trends')
      .then((res) => setTrends(res.data.trends || []))
      .catch(() => setMessage('Unable to load trend data.'));
  }, []);

  const labels = trends.map((t) => t.role);
  const growthData = {
    labels,
    datasets: [
      {
        label: 'Projected Growth % (2024-2034)',
        data: trends.map((t) => t.growth_percent),
        backgroundColor: 'rgba(255, 92, 53, 0.7)'
      }
    ]
  };

  const payData = {
    labels,
    datasets: [
      {
        label: 'Median Pay (May 2024, USD)',
        data: trends.map((t) => t.median_pay),
        backgroundColor: 'rgba(79, 91, 213, 0.7)'
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { labels: { color: 'white' } }
    },
    scales: {
      x: { ticks: { color: 'white' }, grid: { color: 'rgba(255,255,255,0.1)' } },
      y: { ticks: { color: 'white' }, grid: { color: 'rgba(255,255,255,0.1)' } }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl">Job Market Trends</h2>
      {message && <p className="text-white/70">{message}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Projected Growth">
          {trends.length ? <Bar data={growthData} options={options} /> : <p className="text-white/70">No data yet.</p>}
        </Card>
        <Card title="Median Pay">
          {trends.length ? <Bar data={payData} options={options} /> : <p className="text-white/70">No data yet.</p>}
        </Card>
      </div>
      <p className="text-xs text-white/60">
        Source: U.S. Bureau of Labor Statistics Occupational Outlook Handbook. Projections 2024-2034; median pay May 2024.
      </p>
    </div>
  );
}
