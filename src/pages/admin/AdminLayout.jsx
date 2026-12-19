import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { adminApi } from '../../lib/adminApi';

export default function AdminLayout() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    adminApi
      .session()
      .then((data) => {
        if (!cancelled) setSession(data.data);
      })
      .catch(() => {
        if (!cancelled) navigate('/admin/login', { replace: true });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page text-sm text-muted">
        Checking your session…
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="font-display text-xl text-forest">
              Mavuno
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              Administration
            </span>
          </div>

          <nav aria-label="Administration" className="flex items-center gap-5">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `text-sm ${isActive ? 'font-medium text-forest' : 'text-muted hover:text-forest'}`
              }
            >
              Catalogue
            </NavLink>
            <Link to="/" className="text-sm text-muted hover:text-forest">
              Storefront
            </Link>
            <span className="hidden text-xs text-muted sm:inline">
              {session.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-hairline px-3 py-1.5 text-xs text-forest transition-colors hover:bg-surface-alt"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <Outlet />
      </div>
    </div>
  );
}
