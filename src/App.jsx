
// src/App.jsx

import { lazy, Suspense, createContext, useCallback, useContext, useEffect, useState } from 'react';
// ^ EDITED: added `lazy` and `Suspense` to the React import.
//   These are the two primitives that make route-level code splitting work.
//   `lazy()` wraps a dynamic import() so the component's code isn't in the
//   main bundle. `Suspense` catches the "not loaded yet" moment and renders
//   a fallback while the chunk downloads.

import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import Layout from './components/layout/Layout';
import Toast from './components/ui/Toast';

import RouteLoadingFallback from './components/ui/RouteLoadingFallback';
// ^ ADDED: new file, new import. This is a dedicated component instead of
//   an inline JSX spinner because App.jsx is not allowed to define what
//   "loading" looks like — only that a loading state exists. Keeping this
//   as its own component means the Design Socket can later hand it real
//   tokens (skeleton shimmer, brand spinner, whatever) without anyone
//   touching App.jsx again.

/* ---------------------------------------------------------------------- */
/* Page imports — converted from static to lazy                          */
/* ---------------------------------------------------------------------- */

// EDITED BLOCK (all 8 lines below):
// Previously these were static imports at the top of the file:
//     import Home from './pages/Home';
//     import Shop from './pages/Shop';
//     ...etc
// That means every page's JS — and everything each page imports — was
// bundled into the SAME chunk as App.jsx, and loaded on first paint,
// even if the visitor never leaves the homepage.
//
// lazy(() => import(...)) tells the bundler (Vite/Webpack/whatever):
// "don't include this in the main bundle — split it into its own file,
// and only fetch it over the network when this route is actually visited."
//
// Why this matters at YOUR scale specifically: Shop and ProductDetail are
// going to end up importing a search client, filter UI, maybe a gallery/
// zoom library, review components, etc. None of that belongs on the
// Home page's critical path. Doing this now, while each page is still
// thin, costs nothing. Doing it after those pages are heavy means finding
// every accidental import that leaks between pages and breaks the split
// (e.g. a shared util that accidentally pulls in a heavy dependency).
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const About = lazy(() => import('./pages/About'));
const ProjectStatus = lazy(() => import('./pages/ProjectStatus'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminCatalogue = lazy(() => import('./pages/admin/AdminCatalogue'));
const AdminProductEdit = lazy(() => import('./pages/admin/AdminProductEdit'));
const NotFound = lazy(() => import('./pages/NotFound'));

/* -------------------------------------------------------------------------- */
/* Toast Context                                                              */
/* -------------------------------------------------------------------------- */
// UNCHANGED from baseline. Left fully intact — no behavioral edits here.
// Included in full below only so the file reads top-to-bottom; nothing in
// this block was touched.

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((currentToasts) => [
      ...currentToasts,
      { id, message, type },
    ]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((currentToasts) =>
      currentToasts.filter((toast) => toast.id !== id)
    );
  }, []);

  // Auto-dismiss timer — unchanged. Still lives inside useEffect rather
  // than inside addToast(), so timers are cleaned up correctly on
  // unmount/toast-list changes instead of leaking.
  useEffect(() => {
    if (toasts.length === 0) {
      return undefined;
    }

    const timers = toasts.map((toast) =>
      setTimeout(() => {
        removeToast(toast.id);
      }, 3000)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [toasts, removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      <div
        className="fixed top-4 right-4 z-[100] flex flex-col gap-2"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              isOpen
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
              duration={3000}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/* Animated Routes                                                            */
/* -------------------------------------------------------------------------- */

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'Mavuno Seedlings',
      '/shop': 'Shop Seedlings | Mavuno Seedlings',
      '/cart': 'Your Cart | Mavuno Seedlings',
      '/checkout': 'Checkout | Mavuno Seedlings',
      '/wishlist': 'Your Wishlist | Mavuno Seedlings',
      '/about': 'About | Mavuno Seedlings',
      '/project-status': 'Project Status & Next Steps | Mavuno Seedlings',
    };

    document.title = location.pathname.startsWith('/admin')
      ? 'Administration | Mavuno Seedlings'
      : location.pathname.startsWith('/shop/')
        ? 'Product | Mavuno Seedlings'
        : titles[location.pathname] ?? 'Mavuno Seedlings';

    if (!location.hash) {
      // Instant, not the global smooth scroll: a route change from deep in a
      // 31,000 px catalogue must not animate back to the top.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {/* ^ UNCHANGED — deliberately NOT touched. `mode="wait"` controls
          whether the outgoing page finishes its exit animation before the
          incoming page starts entering. That's a motion/behavior decision,
          not a routing/code-splitting decision, and mixing the two edits
          into one commit would make it hard to isolate a regression later
          if the transition timing ever feels off. Reserved for the
          dedicated animation audit mentioned in the Round 2 plan. */}

      <Suspense fallback={<RouteLoadingFallback />}>
        {/* ^ ADDED: this is the actual mechanism that makes lazy() work.
            Without a Suspense boundary somewhere above a lazy component,
            React throws at render time the moment it hits an unresolved
            lazy import. This boundary sits INSIDE AnimatePresence
            (not outside it) so that the page-transition animation and
            the "chunk still loading" state compose correctly — the
            fallback participates in the same enter/exit choreography
            as the real pages, rather than causing a jarring layout pop
            in front of/behind the animation. */}

        <Routes location={location} key={location.pathname}>
          {/* Route table itself — structure UNCHANGED. Every path below
              is identical to baseline; only the *thing each path renders*
              is now a lazy-loaded reference instead of an eagerly
              imported component. */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/project-status" element={<ProjectStatus />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminCatalogue />} />
            <Route path="catalogue" element={<AdminCatalogue />} />
            <Route path="catalogue/:id" element={<AdminProductEdit />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* Application                                                                */
/* -------------------------------------------------------------------------- */
// UNCHANGED. The App shell itself doesn't need to know that its children
// are now lazy — that's the entire point of keeping this boundary clean.
// ToastProvider and Layout have zero awareness of the code-splitting
// decision made two layers below them.

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </ToastProvider>
  );
}




