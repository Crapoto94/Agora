import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Building2, Users, Calendar, Ban, XCircle, Settings, Menu, X, Activity, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const nav = [
  { to: '/',            label: 'Tableau de bord', icon: BarChart3, adminOnly: false },
  { to: '/salles',      label: 'Salles',           icon: Building2, adminOnly: false },
  { to: '/organismes',  label: 'Organismes',       icon: Users,     adminOnly: false },
  { to: '/reservations',label: 'Réservations',     icon: Calendar,  adminOnly: false },
  { to: '/refusees',    label: 'Refusées',         icon: Ban,       adminOnly: false },
  { to: '/annulees',    label: 'Annulées',         icon: XCircle,   adminOnly: false },
  { to: '/parametres',  label: 'Paramétrage DB',   icon: Settings,  adminOnly: false },
  { to: '/utilisateurs',label: 'Utilisateurs',     icon: Shield,    adminOnly: true  },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const visibleNav = nav.filter(n => !n.adminOnly || isAdmin);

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
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-sm font-medium">{user?.displayName || user?.username}</span>
              <span className="text-white/60 text-xs">{isAdmin ? 'Administrateur' : 'Utilisateur'}</span>
            </div>
            <button
              onClick={logout}
              title="Se déconnecter"
              className="flex items-center gap-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg px-2.5 py-1.5 text-sm transition-colors">
              <LogOut size={16} />
              <span className="hidden md:inline">Déconnexion</span>
            </button>
          </div>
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
            {visibleNav.map(({ to, label, icon: Icon }) => (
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
