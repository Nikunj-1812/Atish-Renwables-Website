import { useEffect } from 'react';
import { BarChart3, FolderKanban, Settings, Users, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { prefetchAdminRoute } from '../App';
import logoImg from '../assets/logo.png';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/admin/leads', label: 'Leads', icon: Users },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/team', label: 'Team', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  const navContent = (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="Atish Renewables" className="h-10 w-10 rounded-xl object-contain" />
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">CRM Panel</p>
            <p className="text-base font-semibold text-slate-900">Atish Admin</p>
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav className="grid gap-2" aria-label="Admin Navigation">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onClose?.()}
              onMouseEnter={() => prefetchAdminRoute(item.to)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon size={16} aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-slate-200 lg:bg-white/95 lg:p-6">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/45 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="h-full w-72 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl"
          >
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
