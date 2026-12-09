'use client';

import Link from 'next/link';
import { useState } from 'react';
import CategoryIcon from '../components/CategoryIcon';
import { categories, universities } from '../components/marketplaceOptions';

export default function Home() {
  const [query, setQuery] = useState('');
  const [university, setUniversity] = useState('All universities');

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (university !== 'All universities') params.set('university', university);
    window.location.href = `/browse${params.size ? `?${params}` : ''}`;
  }

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">THE STUDENT MARKETPLACE</p>
        <h1>
          Move In Smarter.
          <br />
          <span>Move Out Easier.</span>
        </h1>
        <p className="hero-copy">
          Buy and sell affordable dorm essentials with students near your
          university.
        </p>

        <form className="search-bar hero-search" onSubmit={handleSearch}>
          <label className="search-input">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              aria-label="Search essentials"
              placeholder="Search essentials..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="university-select">
            <span className="sr-only">Choose a university</span>
            <select
              value={university}
              onChange={(event) => setUniversity(event.target.value)}
            >
              {universities.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <button className="button button-green search-submit" type="submit">
            Find Items
          </button>
        </form>

        <div className="hero-actions">
          <Link className="button button-dark" href="/browse">
            Browse Items
          </Link>
          <Link className="button button-light" href="/sell">
            Sell an Item
          </Link>
        </div>
      </section>

      <section className="category-section" aria-label="Shop by category">
        <div className="section-kicker"><span>01</span><p>Browse by category</p><i /></div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              className="category-card"
              href={`/browse?category=${encodeURIComponent(category.name)}`}
              key={category.name}
            >
              <CategoryIcon name={category.icon} />
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-featured">
        <div className="featured-copy">
          <p className="eyebrow">A BETTER WAY TO PASS IT ON</p>
          <h2>Good finds.<br/><span>Good for your next move.</span></h2>
          <p>Give well-loved dorm essentials a new home, and find what you need just around the corner.</p>
          <Link className="text-link" href="/browse">Explore the marketplace <span>↗</span></Link>
        </div>
        <div className="featured-art" aria-label="Student marketplace, made for campus life">
          <div className="art-sun" />
          <div className="art-sticker sticker-one">PASS IT ON <span>✳</span></div>
          <div className="art-chair"><i/><b/><em/></div>
          <div className="art-plant"><i/><i/><i/><b/></div>
          <div className="art-note">A little less waste.<br/><strong>A lot more room.</strong></div>
          <span className="art-spark">✳</span>
        </div>
      </section>

      <section className="home-note">
        <span className="note-mark">↗</span>
        <p>
          Good finds, closer to home. <Link href="/browse">Explore the student
          marketplace</Link>
        </p>
      </section>
    </main>
  );
}
