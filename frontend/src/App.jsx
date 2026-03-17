import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Insights from './pages/Insights.jsx';
import SkillGap from './pages/SkillGap.jsx';
import Trends from './pages/Trends.jsx';
import Profile from './pages/Profile.jsx';
import Auth from './pages/Auth.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-midnight text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/gap" element={<SkillGap />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}
