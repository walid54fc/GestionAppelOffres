import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGaugeHigh,
  faFileContract,
  faBuilding,
  faBoxOpen,
  faFileSignature,
  faUsers,
  faRightFromBracket,
  faBars,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS = [
  { path: '/', label: 'Tableau de bord', icon: faGaugeHigh },
  { path: '/appels-offre', label: "Appels d'Offres", icon: faFileContract },
  { path: '/soumissionnaires', label: 'Soumissionnaires', icon: faBuilding },
  { path: '/offres', label: 'Offres', icon: faBoxOpen },
  { path: '/actes-engagement', label: "Actes d'Engagement", icon: faFileSignature },
];

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = hasRole('Administrateur')
    ? [...NAV_ITEMS, { path: '/utilisateurs', label: 'Utilisateurs', icon: faUsers }]
    : NAV_ITEMS;

  const sidebarContent = (
    <>
      <div className="relative flex flex-col items-center gap-3 border-b border-white/10 px-5 py-6">
        <img src="/logo-msisf-1.png" alt="Logo MSISF" className="h-auto w-52 shrink-0" />
        <div className="min-w-0 text-center">
          <h2 className="truncate text-2xl font-bold text-white">GAO</h2>
          <p className="truncate text-xs font-medium text-white/70">Gestion des Appels d'Offres</p>
        </div>
        <button
          className="absolute right-3 top-3 rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Fermer le menu"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white shadow-sm'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold text-white">
            {user?.username?.charAt(0)?.toUpperCase() || '?'}
          </span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{user?.username}</span>
            <span className="block truncate text-xs text-white/70">{user?.role}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
        >
          <FontAwesomeIcon icon={faRightFromBracket} />
          Déconnexion
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-gradient-to-b from-brand-700 to-brand-900 shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>
        <span className="text-sm font-semibold text-slate-700">
          GAO — Gestion des Appels d'Offres
        </span>
      </header>

      <main className="w-full flex-1 px-4 pb-10 pt-20 sm:px-6 lg:ml-72 lg:px-10 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
}
