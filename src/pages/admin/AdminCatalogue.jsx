import { useEffect, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import { adminApi } from '../../lib/adminApi';
import CatalogueSeparationNotice from '../../components/admin/CatalogueSeparationNotice';

const PUBLICATION_STATUSES = ['draft', 'in_review', 'published', 'archived'];

function StatusChip({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'border-hairline bg-surface-alt text-muted',
    positive: 'border-leaf/30 bg-leaf/10 text-forest',
    warning: 'border-gold/40 bg-gold/10 text-soil',
    blocked: 'border-clay/30 bg-clay/10 text-forest',
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export default function AdminCatalogue() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    adminApi
      .listProducts('?page=1&pageSize=100')
      .then((data) => {
        if (!cancelled) setProducts(data.data);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.id.toLowerCase().includes(query) ||
        product.category?.label?.toLowerCase().includes(query)
    );
  }, [products, search]);

  const handlePublication = async (product, status) => {
    setError('');
    setNotice('');
    setUpdatingId(product.id);

    try {
      const data = await adminApi.setPublication(product.id, status);
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id ? { ...item, ...data.data } : item
        )
      );
      setNotice(`${product.name}: publication set to ${status}.`);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-forest">
            Catalogue
          </p>
          <h1 className="mt-2 font-display text-3xl text-forest sm:text-4xl">
            Products
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Manage publication of the nursery catalogue. Product content editing
            is the next administrative unit.
          </p>
        </div>

        <div>
          <label htmlFor="admin-product-search" className="sr-only">
            Search products
          </label>
          <input
            id="admin-product-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, ID or category"
            className="w-64 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
          />
        </div>
      </div>

      <CatalogueSeparationNotice />

      {error ? (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="mt-5 rounded-lg border border-leaf/30 bg-leaf/10 px-4 py-3 text-sm text-forest">
          {notice}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-8 text-sm text-muted">Loading products…</p>
      ) : filtered.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-hairline bg-surface p-6 text-sm text-muted">
          No products match this view.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-hairline bg-surface">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-hairline text-[10px] uppercase tracking-[0.14em] text-muted">
              <tr>
                <th scope="col" className="px-5 py-3">Product</th>
                <th scope="col" className="px-5 py-3">Category</th>
                <th scope="col" className="px-5 py-3">Verification</th>
                <th scope="col" className="px-5 py-3">Publication</th>
                <th scope="col" className="px-5 py-3">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td className="px-5 py-4">
                    <Link
                      to={`/admin/catalogue/${product.id}`}
                      className="font-medium text-ink hover:text-forest hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="font-mono text-xs text-muted">{product.id}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {product.category?.label ?? product.categoryId}
                  </td>
                  <td className="px-5 py-4">
                    <StatusChip
                      tone={
                        product.verificationStatus === 'verified'
                          ? 'positive'
                          : product.verificationStatus === 'rejected'
                            ? 'blocked'
                            : 'warning'
                      }
                    >
                      {product.verificationStatus}
                    </StatusChip>
                  </td>
                  <td className="px-5 py-4">
                    <StatusChip
                      tone={
                        product.publicationStatus === 'published'
                          ? 'positive'
                          : 'neutral'
                      }
                    >
                      {product.publicationStatus}
                    </StatusChip>
                  </td>
                  <td className="px-5 py-4">
                    <label htmlFor={`publication-${product.id}`} className="sr-only">
                      Publication status for {product.name}
                    </label>
                    <select
                      id={`publication-${product.id}`}
                      value={product.publicationStatus}
                      disabled={updatingId === product.id}
                      onChange={(event) =>
                        handlePublication(product, event.target.value)
                      }
                      className="rounded-lg border border-hairline bg-page px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 disabled:opacity-50"
                    >
                      {PUBLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
