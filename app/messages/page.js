'use client';

import Link from 'next/link';
import { useState } from 'react';

const chats = [
  { id: 'raeng', name: 'Raeng', initials: 'R', item: 'Adidas Samba XLG Shoes', time: '10:42 am', message: 'Would campus pickup work for you?', online: true, color: 'lavender' },
  { id: 'linn', name: 'Linn Latt Aung', initials: 'L', item: 'Magnetic wallet', time: 'Yesterday', message: 'I can meet after class on Thursday!', color: 'peach' },
  { id: 'myo', name: 'Myo Myat Aung', initials: 'M', item: 'Air pod v5', time: 'Mon', message: 'Still available — let me know if you’re interested.', color: 'blue' },
];

export default function MessagesPage() {
  const [active, setActive] = useState(chats[0]);
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState([]);
  function send(event) { event.preventDefault(); if (!draft.trim()) return; setSent([...sent, { text: draft.trim(), time: 'Just now' }]); setDraft(''); }
  return <main className="messages-page"><div className="messages-heading"><div><p className="eyebrow">CAMPUS CONNECTIONS</p><h1>Your messages</h1><p>Make the hand-off feel easy.</p></div><span className="inbox-count">03 <i>conversations</i></span></div>
    <section className="inbox-shell"><aside className="conversation-list"><div className="inbox-top"><h2>Inbox <span>3</span></h2><button aria-label="New message" className="new-message">＋</button></div><label className="inbox-search"><span>⌕</span><input placeholder="Search conversations"/></label>{chats.map((chat) => <button className={`conversation${active.id === chat.id ? ' active' : ''}`} key={chat.id} onClick={() => setActive(chat)}><span className={`conversation-avatar ${chat.color}`}>{chat.initials}<i className={chat.online ? 'online-dot' : ''}/></span><span className="conversation-main"><strong>{chat.name}</strong><small>{chat.item}</small><em>{chat.message}</em></span><span className="conversation-meta"><small>{chat.time}</small>{chat.online && <i>1</i>}</span></button>)}</aside>
      <div className="chat-panel"><div className="chat-head"><span className={`conversation-avatar ${active.color}`}>{active.initials}<i className={active.online ? 'online-dot' : ''}/></span><div><strong>{active.name}</strong><small>{active.online ? 'Online now' : 'Student seller'}</small></div><button aria-label="More conversation options">···</button></div><Link className="chat-item-card" href="/browse"><span className="item-thumbnail">✳</span><span><small>ABOUT THIS ITEM</small><strong>{active.item}</strong><em>View listing ↗</em></span><b>VIEW</b></Link><div className="chat-date"><span>TODAY</span></div><div className="chat-messages"><div className="message-theirs"><p>Hi! I saw you were interested in my <strong>{active.item}</strong>.</p><small>10:38 am</small></div><div className="message-mine"><p>Hi {active.name.split(' ')[0]}! Is it still available?</p><small>10:40 am <span>✓✓</span></small></div><div className="message-theirs"><p>{active.message}</p><small>{active.time}</small></div>{sent.map((message, index) => <div className="message-mine" key={index}><p>{message.text}</p><small>{message.time} <span>✓</span></small></div>)}</div><form className="chat-compose" onSubmit={send}><button aria-label="Attach a photo" type="button">＋</button><input aria-label="Write a message" onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" value={draft}/><button className="send-message" type="submit" aria-label="Send message">↑</button></form></div></section>
    <p className="messages-note"><span>✳</span> Keep it friendly. Meet in a public spot on campus for the hand-off.</p>
  </main>;
}
