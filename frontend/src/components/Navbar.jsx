import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Home' },
  { to: '/insights', label: 'Career Insights' },
  { to: '/gap', label: 'Skill Gap' },
  { to: '/trends', label: 'Job Market' },
  { to: '/profile', label: 'Profile' }
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-midnight/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="font-display text-xl">CareerAI</div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-1 transition ${isActive ? 'bg-white text-midnight' : 'text-white/80 hover:text-white'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
