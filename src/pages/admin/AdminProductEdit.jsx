import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { adminApi } from '../../lib/adminApi';
import CatalogueSeparationNotice from '../../components/admin/CatalogueSeparationNotice';

const fieldClass =
  'mt-1.5 w-full rounded-lg border border-hairline bg-page px-4 py-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50';

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-red-700" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function AdminProductEdit() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([adminApi.getProduct(id), adminApi.listCategories()])
      .then(([productResponse, categoryResponse]) => {
        if (cancelled) return;
        const item = productResponse.data;
        setProduct(item);
        setCategories(categoryResponse.data);
        setForm({
          name: item.name,
          botanicalName: item.botanicalName,
          categoryId: item.categoryId,
          description: item.description,
          growingGuide: item.growingGuide ?? '',
          heightAtDelivery: item.heightAtDelivery ?? '',
          verificationStatus: item.verificationStatus,
        });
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
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors([]);
    setNotice('');

    try {
      const response = await adminApi.updateProduct(id, form);
      setProduct(response.data);
      setNotice('Product details saved.');
    } catch (saveError) {
      setError(saveError.message);
      setFieldErrors(saveError.details ?? []);
    } finally {
      setSaving(false);
    }
  };

  const handlePublication = async (status) => {
    setError('');
    setFieldErrors([]);
    setNotice('');

    try {
      const response = await adminApi.setPublication(id, status);
      setProduct(response.data);
      setNotice(`Publication set to ${status}.`);
    } catch (updateError) {
      setError(updateError.message);
      setFieldErrors(updateError.details ?? []);
    }
  };

  const errorFor = (field) =>
    fieldErrors.find((item) => item.field === field)?.message;

  if (loading) {
    return <p className="text-sm text-muted">Loading product…</p>;
  }

  if (!form || !product) {
    return (
      <div>
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Product not available.'}
        </p>
        <Link to="/admin" className="mt-4 inline-block text-sm text-forest underline">
          Back to catalogue
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin" className="text-sm text-muted hover:text-forest">
        ← Back to catalogue
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-forest">
            Product · {product.id}
          </p>
          <h1 className="mt-2 font-display text-3xl text-forest sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Slug: <span className="font-mono">{product.slug}</span>
          </p>
        </div>

        <div>
          <label htmlFor="edit-publication" className="sr-only">
            Publication status
          </label>
          <select
            id="edit-publication"
            value={product.publicationStatus}
            onChange={(event) => handlePublication(event.target.value)}
            className="rounded-lg border border-hairline bg-surface px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
          >
            {['draft', 'in_review', 'published', 'archived'].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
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

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-6 rounded-2xl border border-hairline bg-surface p-6 md:grid-cols-2"
      >
        <Field id="product-name" label="Product name" error={errorFor('name')}>
          <input
            id="product-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            aria-describedby={errorFor('name') ? 'product-name-error' : undefined}
            className={fieldClass}
          />
        </Field>

        <Field
          id="product-botanical"
          label="Botanical name"
          error={errorFor('botanicalName')}
        >
          <input
            id="product-botanical"
            name="botanicalName"
            value={form.botanicalName}
            onChange={handleChange}
            className={fieldClass}
          />
        </Field>

        <Field id="product-category" label="Category" error={errorFor('categoryId')}>
          <select
            id="product-category"
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className={fieldClass}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="product-verification"
          label="Verification"
          error={errorFor('verificationStatus')}
        >
          <select
            id="product-verification"
            name="verificationStatus"
            value={form.verificationStatus}
            onChange={handleChange}
            className={fieldClass}
          >
            {['unverified', 'in_review', 'verified', 'rejected'].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>

        <div className="md:col-span-2">
          <Field
            id="product-description"
            label="Description"
            error={errorFor('description')}
          >
            <textarea
              id="product-description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              className={fieldClass}
            />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field
            id="product-growing"
            label="Growing guide"
            error={errorFor('growingGuide')}
          >
            <textarea
              id="product-growing"
              name="growingGuide"
              rows={3}
              value={form.growingGuide}
              onChange={handleChange}
              className={fieldClass}
            />
          </Field>
        </div>

        <Field
          id="product-height"
          label="Height at delivery"
          error={errorFor('heightAtDelivery')}
        >
          <input
            id="product-height"
            name="heightAtDelivery"
            value={form.heightAtDelivery}
            onChange={handleChange}
            className={fieldClass}
          />
        </Field>

        <div className="flex items-end justify-between gap-3 md:col-span-2">
          <p className="max-w-xl text-xs leading-relaxed text-muted">
            Saving validates the complete product. A product cannot be published
            until it is verified and has a primary image.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-forest px-5 py-3 text-sm font-medium text-surface transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save details'}
          </button>
        </div>
      </form>
    </div>
  );
}
