import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Building2, Users, Calendar, Settings, Menu, X, Activity } from 'lucide-react';

const nav = [
  { to: '/',            label: 'Tableau de bord', icon: BarChart3 },
  { to: '/salles',      label: 'Salles',           icon: Building2 },
  { to: '/organismes',  label: 'Organismes',       icon: Users },
  { to: '/reservations',label: 'Réservations',     icon: Calendar },
  { to: '/parametres',  label: 'Paramétrage DB',   icon: Settings },
];

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-ville text-white shadow-md">
        <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1" onClick={() => setOpen(!open)}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Activity size={20} className="text-white/80" />
            <span className="font-bold text-lg tracking-tight">AGORA Stats</span>
            <span className="hidden sm:block text-white/60 text-sm">— Salles de la Ville</span>
          </div>
          <span className="text-white/60 text-xs hidden md:block">Ville d'Ivry-sur-Seine</span>
        </div>
      </header>

      <div className="flex flex-1 max-w-screen-2xl mx-auto w-full">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-14 left-0 z-30 w-56 bg-white border-r border-gray-200 transform transition-transform
          md:static md:translate-x-0 md:inset-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <nav className="p-3 space-y-1 pt-4">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ville text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Overlay mobile */}
        {open && (
          <div className="fixed inset-0 z-20 bg-black/30 md:hidden" onClick={() => setOpen(false)} />
        )}

        {/* Main */}
        <main className="flex-1 p-4 md:p-6 overflow-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
