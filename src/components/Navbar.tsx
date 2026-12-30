import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, LayoutDashboard, LogOut, Menu, ShieldCheck, User as UserIcon, X } from 'lucide-react';

const demoHint = (
  <span className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-xs font-medium">
    Demo preview mode
  </span>
);

export default function Navbar() {
  const { user, logout, demoMode } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'recruiter' ? '/recruiter' : '/dashboard';

  const links = [
    { to: '/', label: 'Home' },
    { to: '/jobs', label: 'Browse Jobs' },
    ...(user ? [{ to: dashboardPath, label: 'Dashboard' }] : []),
  ];

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-navy-950/95 backdrop-blur border-b border-navy-800">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white" onClick={() => setOpen(false)}>
          <span className="bg-navy-500 p-1.5 rounded-lg">
            <Briefcase className="h-5 w-5 text-white" />
          </span>
          <span className="font-display font-semibold text-lg tracking-tight">
            Career<span className="text-navy-300">Connect</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-navy-800 text-white' : 'text-navy-200 hover:text-white hover:bg-navy-900'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {demoMode && demoHint}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm text-navy-100 hover:text-white px-3 py-2 rounded-lg hover:bg-navy-900 transition-colors"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : user.role === 'recruiter' ? (
                  <LayoutDashboard className="h-4 w-4" />
                ) : (
                  <UserIcon className="h-4 w-4" />
                )}
                {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-navy-200 hover:text-white px-3 py-2 rounded-lg hover:bg-navy-900 transition-colors"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-navy-100 hover:text-white px-4 py-2 rounded-lg hover:bg-navy-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold bg-white text-navy-900 px-4 py-2 rounded-lg hover:bg-navy-100 transition-colors"
              >
                Get started
              </Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden text-navy-100 p-2 rounded-lg hover:bg-navy-900"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-navy-950 border-t border-navy-800 px-4 pb-4 pt-2 space-y-1 animate-fade-in">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-navy-800 text-white' : 'text-navy-200 hover:bg-navy-900'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-navy-800 mt-2 space-y-1">
            {demoMode && <div className="px-4 py-1">{demoHint}</div>}
            {user ? (
              <>
                <Link to="/profile" onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-lg text-sm text-navy-200 hover:bg-navy-900">
                  {user.name}
                </Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 rounded-lg text-sm text-navy-200 hover:bg-navy-900">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-lg text-sm text-navy-200 hover:bg-navy-900">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-lg text-sm font-semibold bg-white text-navy-900">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
