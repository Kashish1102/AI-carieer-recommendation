import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { setAuthToken } from '../lib/api.js';
import Card from '../components/Card.jsx';

export default function Home() {
  const [skillsInput, setSkillsInput] = useState('');
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [interestsInput, setInterestsInput] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('careerai_token');
    if (token) setAuthToken(token);
  }, []);

  const runRecommendation = async () => {
    setLoading(true);
    setMessage('');
    try {
      const skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
      const interests = interestsInput.split(',').map(s => s.trim()).filter(Boolean);
      const res = await api.post('/api/recommendations/generate', {
        skills,
        educationLevel,
        interests
      });
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      setMessage('Please login first, then try again.');
    } finally {
      setLoading(false);
    }
  };

  const uploadResume = async (file) => {
    if (!file) return;
    setMessage('');
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await api.post('/api/upload/resume', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSkillsInput(res.data.skills.join(', '));
      setMessage('Skills extracted from resume.');
    } catch (err) {
      setMessage('Resume upload failed.');
    }
  };

  return (
    <div className="space-y-8">
      <section className="hero-grid rounded-3xl p-8 md:p-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h1 className="font-display text-4xl md:text-5xl">CareerAI</h1>
            <p className="mt-4 text-white/80">
              Discover the right career with AI-driven skill matching, gap analysis, and personalized learning paths.
            </p>
            <div className="mt-6 flex gap-3">
              <Link className="rounded-full bg-ember px-5 py-2 font-semibold text-midnight" to="/auth">Get Started</Link>
              <Link className="rounded-full border border-white/30 px-5 py-2" to="/insights">See Insights</Link>
            </div>
          </div>
          <Card title="Find Your Match" className="bg-white/5">
            <div className="space-y-4">
              <input
                className="w-full rounded-xl bg-white/10 px-4 py-3"
                placeholder="Skills (comma separated)"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
              />
              <input
                className="w-full rounded-xl bg-white/10 px-4 py-3"
                placeholder="Interests (comma separated)"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
              />
              <select
                className="w-full rounded-xl bg-white/10 px-4 py-3"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
              >
                <option>High School</option>
                <option>Undergraduate</option>
                <option>Graduate</option>
                <option>Professional</option>
              </select>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer rounded-xl border border-white/20 px-4 py-2 text-sm">
                  Upload Resume
                  <input type="file" className="hidden" onChange={(e) => uploadResume(e.target.files[0])} />
                </label>
                <button
                  onClick={runRecommendation}
                  className="rounded-xl bg-ember px-4 py-2 font-semibold text-midnight"
                  disabled={loading}
                >
                  {loading ? 'Analyzing...' : 'Generate'}
                </button>
              </div>
              {message && <p className="text-sm text-white/70">{message}</p>}
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {recommendations.map((rec) => (
          <Card key={rec.title} title={rec.title}>
            <p className="text-3xl font-display">{rec.matchScore}%</p>
            <p className="text-sm text-white/70">Match Score</p>
            <div className="mt-3">
              <p className="text-sm font-semibold">Missing Skills</p>
              <p className="text-sm text-white/70">{rec.missingSkills?.join(', ') || 'None'}</p>
            </div>
            <div className="mt-3">
              <p className="text-sm font-semibold">Learning Path</p>
              <ul className="text-sm text-white/70">
                {rec.learningPath?.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
