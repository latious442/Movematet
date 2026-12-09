'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import RequireLogin from '../../components/RequireLogin';

function FavoritesContent() {
  const [saved, setSaved] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    fetch('/api/saved-posts')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load saved listings.');
        return result;
      })
      .then((result) => setSaved(result.posts || []))
      .catch((error) => setLoadError(error.message || 'Could not load saved listings.'))
      .finally(() => setIsLoading(false));
  }, []);

  return <main className="browse-page saved-page"><div className="page-intro-row"><div><p className="eyebrow">YOUR LITTLE SHORTLIST</p><h1>Saved items<span className="count-pill">{saved.length}</span></h1><p>Keep the good finds close while you decide.</p></div><Link className="button button-light" href="/browse">Explore items <span>↗</span></Link></div>
    {loadError ? <div className="favorites-empty"><h2>Could not load saved listings.</h2><p>{loadError}</p></div> : isLoading ? <div className="favorites-empty"><p>Loading saved listings from Neon…</p></div> : saved.length ? <section className="product-grid">{saved.map((post) => <article className="saved-card" key={post.id}><Link href="/browse"><img alt={post.caption} src={post.image}/></Link><div><p className="eyebrow">{post.category}</p><h2>{post.caption}</h2><span>{post.delivery} <i>·</i> {post.seller || 'Student seller'}</span><Link className="text-link" href="/messages">Message seller <b>↗</b></Link></div></article>)}</section> : <div className="favorites-empty"><div className="empty-heart">♡</div><p className="eyebrow">A PLACE FOR YOUR MAYBES</p><h2>Nothing saved just yet.</h2><p>Tap the little heart on a listing and it’ll show up here.</p><Link className="button button-dark" href="/browse">Find something lovely <span>↗</span></Link><div className="empty-orbit orbit-one"/><div className="empty-orbit orbit-two"/></div>}
  </main>;
}

export default function FavoritesPage() {
  return <RequireLogin><FavoritesContent /></RequireLogin>;
}
