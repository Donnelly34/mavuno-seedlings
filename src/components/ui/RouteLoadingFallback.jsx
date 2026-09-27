// src/components/ui/RouteLoadingFallback.jsx
//
// NEW FILE — created as a direct consequence of adding Suspense to App.jsx.
//
// Intentionally minimal right now. This is a placeholder, not a finished
// design artifact — it exists so App.jsx has somewhere to point Suspense's
// fallback prop without App.jsx itself containing visual/markup decisions.
//
// When the Design Socket (Foundation/Materials/Behavior) is wired up,
// THIS is the only file that should need editing to give route-loading
// a real look (skeleton shimmer, branded spinner, etc). Nothing in App.jsx
// or the route table should ever need to change for that.

export default function RouteLoadingFallback() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      role="status"
      aria-live="polite"
    >
      {/* aria-live + role="status" so screen readers announce the loading
          state during route transitions — this matters more than it looks
          like it does once code-splitting means real network waits can
          happen between pages, not just instant client-side swaps. */}
      <span className="text-sm text-soil/60">Loading…</span>
    </div>
  );
}