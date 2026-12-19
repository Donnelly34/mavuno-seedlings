import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { adminApi, isAdminApiConfigured } from '../../lib/adminApi';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdminApiConfigured) return;
    setError('');
    setSubmitting(true);

    try {
      await adminApi.login(email, password);
      navigate('/admin', { replace: true });
    } catch (loginError) {
      setError(
        loginError.status === 429
          ? 'Too many attempts. Please wait and try again.'
          : loginError.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-5 py-20">
      <div className="w-full max-w-md rounded-3xl border border-hairline bg-surface p-8 shadow-[var(--shadow-elevated)]">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-forest">
          Mavuno · Administration
        </p>
        <h1 className="mt-3 font-display text-3xl text-forest">
          Sign in to manage the nursery
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Owner access only. There is no public registration.
        </p>

        {!isAdminApiConfigured ? (
          <p className="mt-5 rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 text-sm leading-relaxed text-soil">
            Administration is unavailable in this public preview because no
            backend service is connected. The storefront and catalogue remain
            fully usable without signing in.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="admin-email" className="text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-hairline bg-page px-4 py-3 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="text-sm font-medium text-ink"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-hairline bg-page px-4 py-3 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !isAdminApiConfigured}
            className="w-full rounded-lg bg-forest px-5 py-3 text-sm font-medium text-surface transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <Link
          to="/"
          className="mt-6 inline-block text-xs text-muted underline-offset-4 hover:underline"
        >
          Return to the storefront
        </Link>
      </div>
    </div>
  );
}
