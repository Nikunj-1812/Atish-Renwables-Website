import { LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clearSession, getAdminUser } from '../auth/authStore';
import { api } from '../services/api';
import logoImg from '../assets/logo.png';

export default function Topbar({ onOpenMenu }) {
  const navigate = useNavigate();
  const adminName = getAdminUser();

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (_error) {
      // Ignore API logout failure and clear local session.
    }
    clearSession();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-card sm:gap-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {onOpenMenu ? (
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        ) : null}
        <img src={logoImg} alt="Atish Renewables Logo" className="h-8 w-8 shrink-0 rounded-lg object-contain" />
        <div className="min-w-0">
          <p className="truncate text-[11px] uppercase tracking-[0.14em] text-slate-400 sm:text-xs">Welcome back</p>
          <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{adminName}</h2>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        aria-label="Logout"
        className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
      >
        <LogOut size={16} aria-hidden="true" />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </header>
  );
}
