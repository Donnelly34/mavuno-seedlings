// Shared disclosure for the administration screens. Keep it factual: the
// limitation is missing storefront integration, not broken publication.
export default function CatalogueSeparationNotice() {
  return (
    <div className="mt-6 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm leading-relaxed text-soil">
      <p className="font-medium text-forest">
        The staff catalogue and the public shop are currently separate.
      </p>
      <p className="mt-1">
        Changes saved here update the backend catalogue only. They do not yet
        appear automatically in the public storefront, which continues to read
        the legacy catalogue until the integration milestone is completed.
        Publication status controls what the backend API exposes — not what the
        current public shop displays.
      </p>
    </div>
  );
}
