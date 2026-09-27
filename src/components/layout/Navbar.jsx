
// src/components/layout/Navbar.jsx

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import { Heart, Menu, Search, ShoppingCart, X } from 'lucide-react';

import useCartStore from '../../store/useCartStore';
import useWishlistStore from '../../store/useWishlistStore';
import useReducedMotion from '../../hooks/useReducedMotion';
import { navbarGlass, navbarTransparent } from '../../design/materials/glass';

// Behavior layer — motion values extracted, not reinvented.
import {
  drawerSlideVariants,
  drawerSpringTransition,
  collapseRevealVariants,
  activeIndicatorTransition,
  cartBumpKeyframes,
  cartBumpTransition,
  NAVBAR_SCROLL_THRESHOLD,
} from '../../design/behavior/motion';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const location = useLocation();
  const { scrollY } = useScroll();
  const prefersReduced = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartIconRef = useRef(null);
  const previousCartCount = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    // Named threshold, not a magic number.
    const shouldBeScrolled = latest > NAVBAR_SCROLL_THRESHOLD;
    setScrolled((current) =>
      current === shouldBeScrolled ? current : shouldBeScrolled
    );
  });

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);

  const totalCartItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalWishlistItems = wishlistItems.length;

  useEffect(() => {
    const previousCount = previousCartCount.current;

    if (
      !prefersReduced &&
      totalCartItems > 0 &&
      previousCount !== totalCartItems
    ) {
      const element = cartIconRef.current;
      if (element) {
        animate(element, cartBumpKeyframes, cartBumpTransition);
      }
    }

    previousCartCount.current = totalCartItems;
  }, [totalCartItems, prefersReduced]);

  // Search is a local no-op. Fine now, won't survive 100k SKUs —
  // needs a debounced call to a real search backend eventually.
  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    setSearchOpen(false);
  };

  const handleSearchToggle = () => setSearchOpen((c) => !c);
  const handleMobileToggle = () => setMobileOpen((c) => !c);
  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <motion.nav
    className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
      scrolled ? navbarGlass : navbarTransparent
    }`}
    aria-label="Primary navigation"
  >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between md:h-20">
          <Link to="/" className="flex flex-shrink-0 items-center gap-2" aria-label="Mavuno Seedlings home">
            <LogoMark />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
                Mavuno
              </span>
              <span className="font-body text-xs uppercase tracking-widest text-white/80">
                Seedlings
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Desktop navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} {...item} prefersReduced={prefersReduced} />
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              type="button"
              onClick={handleSearchToggle}
              className="p-1 text-white transition-colors hover:text-gold"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
              aria-controls="navbar-search"
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <Link
              to="/wishlist"
              className="relative p-1 text-white transition-colors hover:text-gold"
              aria-label={`Wishlist${totalWishlistItems > 0 ? `, ${totalWishlistItems} items` : ''}`}
            >
              <Heart className="h-5 w-5" />
              <ItemCountBadge count={totalWishlistItems} />
            </Link>

            <Link
              to="/cart"
              className="relative p-1 text-white transition-colors hover:text-gold"
              aria-label={`Cart${totalCartItems > 0 ? `, ${totalCartItems} items` : ''}`}
            >
              <motion.div ref={cartIconRef}>
                <ShoppingCart className="h-5 w-5" />
              </motion.div>
              <ItemCountBadge count={totalCartItems} />
            </Link>

            <button
              type="button"
              onClick={handleMobileToggle}
              className="ml-2 p-1 text-white transition-colors hover:text-gold md:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              id="navbar-search"
              initial={prefersReduced ? false : collapseRevealVariants.hidden}
              animate={collapseRevealVariants.visible}
              exit={prefersReduced ? false : collapseRevealVariants.hidden}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className="overflow-hidden"
            >
              <form onSubmit={handleSearchSubmit} className="pb-4">
                <label htmlFor="navbar-search-input" className="sr-only">
                  Search seedlings
                </label>
                <input
                  id="navbar-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search seedlings..."
                  autoFocus
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-white/60 focus:border-gold focus:outline-none"
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <>
            {/* Single-use fade, left inline. */}
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? false : { opacity: 0 }}
              className="fixed inset-0 z-[55] bg-black/30 md:hidden"
            />

            <motion.aside
              id="mobile-navigation"
              initial={prefersReduced ? false : drawerSlideVariants.hidden}
              animate={drawerSlideVariants.visible}
              exit={prefersReduced ? false : drawerSlideVariants.hidden}
              transition={prefersReduced ? { duration: 0 } : drawerSpringTransition}
              className="fixed inset-y-0 right-0 z-[60] w-72 bg-forest shadow-2xl md:hidden"
              aria-label="Mobile navigation"
            >
              <div className="flex h-full flex-col px-6 pt-20">
                <button
                  type="button"
                  onClick={closeMobileMenu}
                  className="absolute right-4 top-4 p-1 text-white transition-colors hover:text-gold"
                  aria-label="Close navigation menu"
                >
                  <X className="h-6 w-6" />
                </button>

                <nav className="flex flex-col gap-4">
                  {NAV_ITEMS.map((item) => (
                    <MobileLink key={item.to} {...item} onClick={closeMobileMenu} />
                  ))}
                  <MobileLink to="/wishlist" label="Wishlist" onClick={closeMobileMenu} />
                  <MobileLink to="/cart" label="Cart" onClick={closeMobileMenu} />
                </nav>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function LogoMark() {
  // Hex values match Foundation's leaf/forest tokens but can't reference
  // them directly — SVG attrs, not Tailwind classes. Deferred, not fixed.
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 3C10 8 2 14 2 18C2 26 10 34 18 34C26 34 34 26 34 18C34 14 26 8 18 3Z" fill="#4A7C59" />
      <path d="M18 3C18 3 18 34 18 34" stroke="#1B2E1F" strokeWidth="1.5" />
      <path d="M18 10C14 10 10 14 10 18" stroke="#1B2E1F" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function ItemCountBadge({ count }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[10px] font-bold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function NavLink({ to, label, prefersReduced }) {
  const location = useLocation();
  const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`relative inline-block px-1 py-0.5 text-sm font-medium transition-colors hover:text-gold ${
        isActive ? 'text-gold' : 'text-white'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      <span className="relative z-10">{label}</span>
      {isActive &&
        (prefersReduced ? (
          <span className="pointer-events-none absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-gold" />
        ) : (
          <motion.span
            layoutId="navbar-indicator"
            className="pointer-events-none absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-gold"
            transition={activeIndicatorTransition}
          />
        ))}
    </Link>
  );
}

function MobileLink({ to, label, onClick }) {
  const location = useLocation();
  const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`border-b border-white/10 py-2 text-lg font-medium transition-colors ${
        isActive ? 'text-gold' : 'text-white hover:text-gold'
      }`}
    >
      {label}
    </Link>
  );
}






/**
 * 
 * FOR COMPARISON PURPOSES...
 * 
 *

// src/components/layout/Navbar.jsx

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import {
  Heart,
  Menu,
  Search,
  ShoppingCart,
  X,
} from 'lucide-react';

import useCartStore from '../../store/useCartStore';
import useWishlistStore from '../../store/useWishlistStore';
import useReducedMotion from '../../hooks/useReducedMotion';

/* -------------------------------------------------------------------------- */
/* Navigation                                                                 */
/* -------------------------------------------------------------------------- 

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Home',
  },
  {
    to: '/shop',
    label: 'Shop',
  },
  {
    to: '/about',
    label: 'About',
  },
];

/* -------------------------------------------------------------------------- */
/* Navbar                                                                     */
/* --------------------------------------------------------------------------

export default function Navbar() {
  const location = useLocation();
  const { scrollY } = useScroll();
  const prefersReduced = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartIconRef = useRef(null);
  const previousCartCount = useRef(0);

  /* ------------------------------------------------------------------------ */
  /* Scroll state                                                             */
  /* ------------------------------------------------------------------------ 

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const shouldBeScrolled = latest > 80;

    setScrolled((current) =>
      current === shouldBeScrolled
        ? current
        : shouldBeScrolled
    );
  });

  /* ------------------------------------------------------------------------ */
  /* Close transient navigation UI when route changes                        */
  /* ------------------------------------------------------------------------

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  /* ------------------------------------------------------------------------ */
  /* Cart / wishlist state                                                    */
  /* ------------------------------------------------------------------------ 

  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);

  const totalCartItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalWishlistItems = wishlistItems.length;

  /* ------------------------------------------------------------------------ */
  /* Cart animation                                                           */
  /* ------------------------------------------------------------------------

  useEffect(() => {
    const previousCount = previousCartCount.current;

    if (
      !prefersReduced &&
      totalCartItems > 0 &&
      previousCount !== totalCartItems
    ) {
      const element = cartIconRef.current;

      if (element) {
        animate(
          element,
          {
            scale: [1, 1.3, 0.9, 1.05, 1],
          },
          {
            duration: 0.5,
            ease: 'easeOut',
          }
        );
      }
    }

    previousCartCount.current = totalCartItems;
  }, [totalCartItems, prefersReduced]);

  /* ------------------------------------------------------------------------ */
  /* Search                                                                   */
  /* ------------------------------------------------------------------------ 

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      return;
    }

    /*
     * Search functionality can later be connected to the Shop page's
     * URL/search state. For now we simply close the temporary search UI.
    setSearchOpen(false);
  };

  const handleSearchToggle = () => {
    setSearchOpen((current) => !current);
  };

  const handleMobileToggle = () => {
    setMobileOpen((current) => !current);
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <motion.nav
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'bg-forest' : 'bg-transparent'
      }`}
      aria-label="Primary navigation"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* ---------------------------------------------------------------- */
        /* Main navigation bar                                              */
        /* ---------------------------------------------------------------- 

        <div className="flex h-16 items-center justify-between md:h-20">

          {/* Logo }

          <Link
            to="/"
            className="flex flex-shrink-0 items-center gap-2"
            aria-label="Mavuno Seedlings home"
          >
            <LogoMark />

            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
                Mavuno
              </span>

              <span className="font-body text-xs uppercase tracking-widest text-white/80">
                Seedlings
              </span>
            </div>
          </Link>

          {/* Desktop navigation}
          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Desktop navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                {...item}
                prefersReduced={prefersReduced}
              />
            ))}
          </nav>

          {/* Action buttons }
          <div className="flex items-center gap-3 md:gap-5">

            {/* Search }
            <button
              type="button"
              onClick={handleSearchToggle}
              className="p-1 text-white transition-colors hover:text-gold"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
              aria-controls="navbar-search"
            >
              {searchOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </button>

            {/* Wishlist }
            <Link
              to="/wishlist"
              className="relative p-1 text-white transition-colors hover:text-gold"
              aria-label={`Wishlist${
                totalWishlistItems > 0
                  ? `, ${totalWishlistItems} items`
                  : ''
              }`}
            >
              <Heart className="h-5 w-5" />

              <ItemCountBadge count={totalWishlistItems} />
            </Link>

            {/* Cart }
            <Link
              to="/cart"
              className="relative p-1 text-white transition-colors hover:text-gold"
              aria-label={`Cart${
                totalCartItems > 0
                  ? `, ${totalCartItems} items`
                  : ''
              }`}
            >
              <motion.div ref={cartIconRef}>
                <ShoppingCart className="h-5 w-5" />
              </motion.div>

              <ItemCountBadge count={totalCartItems} />
            </Link>

            {/* Mobile menu }
            <button
              type="button"
              onClick={handleMobileToggle}
              className="ml-2 p-1 text-white transition-colors hover:text-gold md:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>

          </div>
        </div>

        {/* ---------------------------------------------------------------- */
        /* Search                                                           */
        /* ---------------------------------------------------------------- *

        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              id="navbar-search"
              initial={
                prefersReduced
                  ? false
                  : {
                      height: 0,
                      opacity: 0,
                    }
              }
              animate={{
                height: 'auto',
                opacity: 1,
              }}
              exit={
                prefersReduced
                  ? false
                  : {
                      height: 0,
                      opacity: 0,
                    }
              }
              transition={{
                duration: prefersReduced ? 0 : 0.2,
              }}
              className="overflow-hidden"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="pb-4"
              >
                <label
                  htmlFor="navbar-search-input"
                  className="sr-only"
                >
                  Search seedlings
                </label>

                <input
                  id="navbar-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Search seedlings..."
                  autoFocus
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-white/60 focus:border-gold focus:outline-none"
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ------------------------------------------------------------------ */
      /* Mobile navigation drawer                                           */
      /* ------------------------------------------------------------------ *

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <>
            {/* Backdrop }
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              initial={
                prefersReduced
                  ? false
                  : { opacity: 0 }
              }
              animate={{ opacity: 1 }}
              exit={
                prefersReduced
                  ? false
                  : { opacity: 0 }
              }
              className="fixed inset-0 z-[55] bg-black/30 md:hidden"
            />

            {/* Drawer }
            <motion.aside
              id="mobile-navigation"
              initial={
                prefersReduced
                  ? false
                  : { x: '100%' }
              }
              animate={{ x: 0 }}
              exit={
                prefersReduced
                  ? false
                  : { x: '100%' }
              }
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : {
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }
              }
              className="fixed inset-y-0 right-0 z-[60] w-72 bg-forest shadow-2xl md:hidden"
              aria-label="Mobile navigation"
            >
              <div className="flex h-full flex-col px-6 pt-20">

                <button
                  type="button"
                  onClick={closeMobileMenu}
                  className="absolute right-4 top-4 p-1 text-white transition-colors hover:text-gold"
                  aria-label="Close navigation menu"
                >
                  <X className="h-6 w-6" />
                </button>

                <nav className="flex flex-col gap-4">
                  {NAV_ITEMS.map((item) => (
                    <MobileLink
                      key={item.to}
                      {...item}
                      onClick={closeMobileMenu}
                    />
                  ))}

                  <MobileLink
                    to="/wishlist"
                    label="Wishlist"
                    onClick={closeMobileMenu}
                  />

                  <MobileLink
                    to="/cart"
                    label="Cart"
                    onClick={closeMobileMenu}
                  />
                </nav>

              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Logo                                                                       */
/* -------------------------------------------------------------------------- 

function LogoMark() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18 3C10 8 2 14 2 18C2 26 10 34 18 34C26 34 34 26 34 18C34 14 26 8 18 3Z"
        fill="#4A7C59"
      />

      <path
        d="M18 3C18 3 18 34 18 34"
        stroke="#1B2E1F"
        strokeWidth="1.5"
      />

      <path
        d="M18 10C14 10 10 14 10 18"
        stroke="#1B2E1F"
        strokeWidth="1.2"
        fill="none"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Badge                                                                      */
/* -------------------------------------------------------------------------- 

function ItemCountBadge({ count }) {
  if (count <= 0) {
    return null;
  }

  return (
    <span className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[10px] font-bold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Desktop navigation link                                                   */
/* -------------------------------------------------------------------------- 

function NavLink({
  to,
  label,
  prefersReduced,
}) {
  const location = useLocation();

  const isActive =
    to === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`relative inline-block px-1 py-0.5 text-sm font-medium transition-colors hover:text-gold ${
        isActive ? 'text-gold' : 'text-white'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      <span className="relative z-10">
        {label}
      </span>

      {isActive &&
        (prefersReduced ? (
          <span className="pointer-events-none absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-gold" />
        ) : (
          <motion.span
            layoutId="navbar-indicator"
            className="pointer-events-none absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-gold"
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 30,
            }}
          />
        ))}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile navigation link                                                    */
/* -------------------------------------------------------------------------- 

function MobileLink({
  to,
  label,
  onClick,
}) {
  const location = useLocation();

  const isActive =
    to === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`border-b border-white/10 py-2 text-lg font-medium transition-colors ${
        isActive
          ? 'text-gold'
          : 'text-white hover:text-gold'
      }`}
    >
      {label}
    </Link>
  );
}
*/