import { useState } from 'react';
import api, { setAuthToken } from '../lib/api.js';
import Card from '../components/Card.jsx';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const url = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const payload = isLogin ? { email: form.email, password: form.password } : form;
      const res = await api.post(url, payload);
      localStorage.setItem('careerai_token', res.data.token);
      setAuthToken(res.data.token);
      setMessage('Authenticated successfully. You can return to Home.');
    } catch (err) {
      setMessage('Authentication failed.');
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card title={isLogin ? 'Welcome Back' : 'Create Your Account'}>
        <form onSubmit={submit} className="space-y-4">
          {!isLogin && (
            <input
              className="w-full rounded-xl bg-white/10 px-4 py-3"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            className="w-full rounded-xl bg-white/10 px-4 py-3"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="w-full rounded-xl bg-white/10 px-4 py-3"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="w-full rounded-xl bg-ember px-4 py-3 font-semibold text-midnight">
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-white/70">{message}</p>}
      </Card>
      <Card title="Why CareerAI?" className="hero-grid">
        <ul className="space-y-3 text-white/80">
          <li>AI-powered matching to the most suitable roles.</li>
          <li>Skill gap analysis with personalized learning steps.</li>
          <li>Track recommendation history in your dashboard.</li>
        </ul>
        <button
          className="mt-6 rounded-full border border-white/30 px-5 py-2 text-sm"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? 'New here? Create account' : 'Already have an account? Login'}
        </button>
      </Card>
    </div>
  );
}
