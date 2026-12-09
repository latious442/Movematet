'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/browse', label: 'Browse listings' },
  { href: '/sell', label: 'Sell an item' },
  { href: '/messages', label: 'Messages' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <Link aria-label="MoveMate home" className="brand" href="/">
        <span className="brand-wordmark">Dorm<span>Mate</span><i>✳</i></span>
      </Link>

      <nav aria-label="Quick links" className="main-nav">
        <Link aria-label="Favorites" className="header-icon-link" href="/favorites" title="Favorites">
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
          >
            <path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z" />
          </svg>
        </Link>
        <Link aria-label="Sell an item" className="header-icon-link" href="/sell" title="Sell an item">
          <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path d="m4 16 11-11a2.1 2.1 0 0 1 3 3L7 19l-4 1zM13.5 6.5l4 4" /></svg>
        </Link>
        <Link aria-label="Messages" className="header-icon-link" href="/messages" title="Messages">
          <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
        </Link>
      </nav>

      <div className="header-actions">
        <Link className="button button-dark profile-button" href="/register">
          Profile
        </Link>
        <button aria-expanded={menuOpen} aria-label="Open navigation menu" className={`menu-button${menuOpen ? ' is-open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} type="button">
          <span></span><span></span>
        </button>
      </div>
      {menuOpen && <nav aria-label="Main navigation" className="menu-panel">{links.map((link) => <Link aria-current={pathname === link.href ? 'page' : undefined} href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>{link.label}<span>↗</span></Link>)}<Link href="/favorites" onClick={() => setMenuOpen(false)}>Favorites<span>↗</span></Link></nav>}
    </header>
  );
}
