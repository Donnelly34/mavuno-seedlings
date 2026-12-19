// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';

import {
MapPin,
Phone,
Mail,
} from 'lucide-react';

import {
siInstagram,
siFacebook,
siWhatsapp,
} from 'simple-icons';

import { CATEGORIES } from '../../data/products';
import { contactDetails, socialLinks } from '../../data/siteConfig';

const SOCIAL_ICONS = {
  instagram: siInstagram,
  facebook: siFacebook,
  whatsapp: siWhatsapp,
};

function BrandIcon({ icon, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

export default function Footer() {
return (
    <footer className="bg-forest text-ivory pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

      {/* Brand column */}
      <div className="lg:col-span-1">
        <div className="flex items-center gap-2 mb-4">
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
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

          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold text-white">
              Mavuno
            </span>
            <span className="text-xs text-white/70 font-body tracking-widest uppercase">
              Seedlings
            </span>
          </div>
        </div>

        <p className="text-white/60 text-sm leading-relaxed mb-6">
          Rooted in Kenya. Growing for the world.
        </p>

        <div className="mt-6 flex items-center gap-4">
          {socialLinks.map((social) => {
            const icon = SOCIAL_ICONS[social.id];
            if (!icon) return null;

            return social.href ? (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="text-white/70 transition-colors hover:text-surface"
              >
                <BrandIcon icon={icon} />
              </a>
            ) : (
              <span
                key={social.id}
                role="img"
                aria-label={`${social.name} (official link not yet available)`}
                className="text-white/35"
              >
                <BrandIcon icon={icon} />
              </span>
            );
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h3 className="font-display text-lg font-semibold text-white mb-4">
          Quick Links
        </h3>

        <ul className="space-y-2.5">
          {['Home', 'Shop', 'About', 'Cart', 'Wishlist'].map((link) => (
            <li key={link}>
              <Link
                to={`/${link.toLowerCase() === 'home' ? '' : link.toLowerCase()}`}
                className="text-white/60 hover:text-surface transition-colors text-sm"
              >
                {link}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-display text-lg font-semibold text-white mb-4">
          Categories
        </h3>

        <ul className="space-y-2">
          {CATEGORIES.slice(0, 6).map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/shop?category=${cat.id}`}
                className="text-white/60 hover:text-surface transition-colors text-sm flex items-center gap-1.5"
              >
                <span>{cat.emoji}</span>
                {cat.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Contact */}
      <div>
        <h3 className="font-display text-lg font-semibold text-white mb-4">
          Contact
        </h3>

        <ul className="space-y-3">
          <li className="flex items-start gap-2.5 text-white/60 text-sm">
            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-leaf" />
            <span>{contactDetails.location}</span>
          </li>

          <li className="flex items-center gap-2.5 text-white/60 text-sm">
            <Phone className="h-4 w-4 flex-shrink-0 text-leaf" />
            {contactDetails.phone ? (
              <a
                href={`tel:${contactDetails.phone.replace(/\s+/g, '')}`}
                className="hover:text-surface transition-colors"
              >
                {contactDetails.phone}
              </a>
            ) : (
              <span>Phone number to be confirmed</span>
            )}
          </li>

          <li className="flex items-center gap-2.5 text-white/60 text-sm">
            <Mail className="h-4 w-4 flex-shrink-0 text-leaf" />
            {contactDetails.email ? (
              <a
                href={`mailto:${contactDetails.email}`}
                className="hover:text-surface transition-colors"
              >
                {contactDetails.email}
              </a>
            ) : (
              <span>Email address to be confirmed</span>
            )}
          </li>
        </ul>
      </div>

    </div>

    {/* Bottom bar */}
    <div className="mt-12 pt-6 border-t border-white/10">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-white/40 text-xs">
          &copy; {new Date().getFullYear()} Mavuno Seedlings. All rights reserved.
        </p>
        <Link
          to="/project-status"
          className="text-white/40 text-xs transition-colors hover:text-surface"
        >
          Project Status &amp; Next Steps
        </Link>
      </div>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-white/40 sm:text-left">
        Digital experience developed and edited by Donnel Muga. GitHub repository maintained under{' '}
        <a
          href="https://github.com/Donnelly34"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-surface"
        >
          Donnelly34
        </a>
        .
      </p>
    </div>
  </div>
</footer>
);
}