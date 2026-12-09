'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { products } from '../../components/marketplaceData';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  useEffect(() => {
    try { setFavorites(JSON.parse(localStorage.getItem('movemate-favorites') || '[]')); } catch { setFavorites([]); }
  }, []);
  const saved = products.filter((product) => favorites.includes(product.id));
  return <main className="browse-page saved-page"><div className="page-intro-row"><div><p className="eyebrow">YOUR LITTLE SHORTLIST</p><h1>Saved items<span className="count-pill">{saved.length}</span></h1><p>Keep the good finds close while you decide.</p></div><Link className="button button-light" href="/browse">Explore items <span>↗</span></Link></div>
    {saved.length ? <section className="product-grid">{saved.map((product) => <article className="saved-card" key={product.id}><Link href="/browse"><img alt={product.name} src={product.image}/></Link><div><p className="eyebrow">{product.category}</p><h2>{product.name}</h2><span>฿{product.price} <i>·</i> {product.university}</span><Link className="text-link" href="/messages">Message seller <b>↗</b></Link></div></article>)}</section> : <div className="favorites-empty"><div className="empty-heart">♡</div><p className="eyebrow">A PLACE FOR YOUR MAYBES</p><h2>Nothing saved just yet.</h2><p>Tap the little heart on anything you like and it’ll show up here.</p><Link className="button button-dark" href="/browse">Find something lovely <span>↗</span></Link><div className="empty-orbit orbit-one"/><div className="empty-orbit orbit-two"/></div>}
  </main>;
}
