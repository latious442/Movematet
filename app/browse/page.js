'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import CategoryIcon from '../../components/CategoryIcon';
import { categories, products, universities } from '../../components/marketplaceData';

function ProductCard({ product, isFavorite, onToggleFavorite }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img alt={product.name} className="product-image" src={product.image} />
        <span className="verified-badge">
          <span className="status-dot" />
          {product.isDatabasePost ? 'Student listing' : 'Verified student'}
        </span>
        <button
          aria-label={
            isFavorite
              ? `Remove ${product.name} from favorites`
              : `Add ${product.name} to favorites`
          }
          aria-pressed={isFavorite}
          className={`favorite-button${isFavorite ? ' selected' : ''}`}
          onClick={() => onToggleFavorite(product.id)}
          type="button"
        >
          <svg
            aria-hidden="true"
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
          >
            <path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z" />
          </svg>
        </button>
        <span className="availability-badge">Available</span>
      </div>
      <div className="product-content">
        <div className="product-title-row">
          <h2 title={product.name}>{product.name}</h2>
          {product.price != null && <span className="product-price">฿{product.price}</span>}
        </div>
        <div className="product-tags">
          {product.university && <span className="tag tag-campus">{product.university}</span>}
          {product.condition && <span className="tag tag-condition">{product.condition}</span>}
        </div>
        <p className="product-description">{product.description}</p>
        <div className="delivery-tags">
          {product.delivery.map((method) => (
            <span className="delivery-tag" key={method}>
              <span className="status-dot" />
              {method}
            </span>
          ))}
        </div>
        <div className="seller-row">
          <span className="seller-avatar">{product.initials}</span>
          <span className="seller-name">
            <span>Listed by</span>
            <strong>{product.seller}</strong>
          </span>
          <Link
            aria-label={`Message ${product.seller}`}
            className="message-button"
            href="/messages"
          >
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BrowsePage() {
  const [query, setQuery] = useState('');
  const [university, setUniversity] = useState('All universities');
  const [category, setCategory] = useState('All items');
  const [favorites, setFavorites] = useState([]);
  const [databaseProducts, setDatabaseProducts] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') || '');
    setUniversity(params.get('university') || 'All universities');
    setCategory(params.get('category') || 'All items');
    fetch('/api/posts')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load posts')))
      .then((result) => {
        setDatabaseProducts((result.posts || []).map((post) => ({
          id: `post-${post.id}`,
          isDatabasePost: true,
          name: post.caption,
          price: null,
          image: post.image,
          university: '',
          condition: '',
          description: post.caption,
          seller: post.seller || 'Student seller',
          initials: (post.seller || 'S').slice(0, 1).toUpperCase(),
          category: post.category,
          delivery: [post.delivery],
        })));
      })
      .catch(() => setDatabaseProducts([]));
  }, []);

  const allProducts = useMemo(() => [...databaseProducts, ...products], [databaseProducts]);
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return allProducts.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        [product.name, product.description, product.category, product.university]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesUniversity =
        university === 'All universities' ||
        !product.university ||
        product.university.toLowerCase() === university.toLowerCase();
      const matchesCategory =
        category === 'All items' || product.category === category;
      return matchesQuery && matchesUniversity && matchesCategory;
    });
  }, [allProducts, category, query, university]);

  function toggleFavorite(id) {
    setFavorites((current) => {
      const updated = current.includes(id)
        ? current.filter((favorite) => favorite !== id)
        : [...current, id];
      try { localStorage.setItem('movemate-favorites', JSON.stringify(updated)); } catch {}
      return updated;
    });
  }

  return (
    <main className="browse-page">
      <section className="browse-heading">
        <p className="eyebrow">FIND YOUR NEXT GOOD THING</p>
        <h1>Browse items</h1>
        <p>Dorm essentials from students near you.</p>
        <form className="search-bar browse-search" onSubmit={(event) => event.preventDefault()}>
          <label className="search-input">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              aria-label="Search items"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search essentials..."
              value={query}
            />
          </label>
          <label className="university-select">
            <span className="sr-only">Choose a university</span>
            <select
              onChange={(event) => setUniversity(event.target.value)}
              value={university}
            >
              {universities.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <button className="button button-green search-submit" type="submit">
            Find items
          </button>
        </form>
      </section>

      <div aria-label="Filter by category" className="browse-categories">
        <button
          className={`category-filter${category === 'All items' ? ' active' : ''}`}
          onClick={() => setCategory('All items')}
          type="button"
        >
          All items
        </button>
        {categories.map((item) => (
          <button
            className={`category-filter${category === item.name ? ' active' : ''}`}
            key={item.name}
            onClick={() => setCategory(item.name)}
            type="button"
          >
            <CategoryIcon name={item.icon} />
            {item.name}
          </button>
        ))}
      </div>

      <div className="results-heading">
        <h2>{category === 'All items' ? 'Recently listed' : category}</h2>
        <span>{filteredProducts.length} items</span>
      </div>

      {filteredProducts.length ? (
        <section aria-label="Marketplace items" className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              isFavorite={favorites.includes(product.id)}
              key={product.id}
              onToggleFavorite={toggleFavorite}
              product={product}
            />
          ))}
        </section>
      ) : (
        <div className="empty-results">
          <span aria-hidden="true">⌕</span>
          <h2>No items found</h2>
          <p>Try a different search or university.</p>
          <button
            className="button button-light"
            onClick={() => {
              setQuery('');
              setUniversity('All universities');
              setCategory('All items');
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
}
