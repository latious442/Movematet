'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import RequireLogin from '../../components/RequireLogin';

function getOtherName(message, currentName) {
  return message.sender_name === currentName ? message.receiver_name : message.sender_name;
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

function getColor(name) {
  const colors = ['lavender', 'peach', 'blue'];
  const score = [...name].reduce((total, character) => total + character.charCodeAt(0), 0);
  return colors[score % colors.length];
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function MessagesContent() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeName, setActiveName] = useState('');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [userSearchError, setUserSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadMessages() {
      try {
        const sessionResponse = await fetch('/api/auth/session', { cache: 'no-store' });
        const session = await sessionResponse.json();
        if (!sessionResponse.ok || !session.user) {
          throw new Error(session.error || 'Log in to view your messages.');
        }
        if (!isCurrent) return;
        setUser(session.user);

        const response = await fetch('/api/messages', { cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load messages.');
        if (!isCurrent) return;

        setMessages(result.messages);
        const firstConversation = [...result.messages]
          .reverse()
          .map((message) => getOtherName(message, session.user.name))
          .find(Boolean);
        setActiveName(firstConversation || '');
      } catch (loadError) {
        if (isCurrent) setError(loadError.message || 'Unable to load messages.');
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadMessages();
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    const query = search.trim();
    if (!query || !user) {
      setUsers([]);
      setUserSearchError('');
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setIsSearching(true);
      setUserSearchError('');
      try {
        const response = await fetch(`/api/users?search=${encodeURIComponent(query)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to search users.');
        setUsers(result.users);
      } catch (searchError) {
        if (searchError.name !== 'AbortError') {
          setUsers([]);
          setUserSearchError(searchError.message || 'Unable to search users.');
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 150);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, user]);

  const conversations = useMemo(() => {
    if (!user) return [];
    const latestByName = new Map();
    for (const message of messages) {
      const name = getOtherName(message, user.name);
      if (name) latestByName.set(name, message);
    }
    if (activeName && !latestByName.has(activeName)) latestByName.set(activeName, null);
    return [...latestByName.entries()]
      .map(([name, latest]) => ({ name, latest }))
      .sort((left, right) => {
        if (!left.latest) return 1;
        if (!right.latest) return -1;
        return new Date(right.latest.send_at) - new Date(left.latest.send_at);
      });
  }, [activeName, messages, user]);

  const activeMessages = messages.filter((message) => (
    user
    && activeName
    && (
      (message.sender_name === user.name && message.receiver_name === activeName)
      || (message.sender_name === activeName && message.receiver_name === user.name)
    )
  ));
  const conversationCount = user
    ? new Set(messages.map((message) => getOtherName(message, user.name)).filter(Boolean)).size
    : 0;

  async function send(event) {
    event.preventDefault();
    const textBody = draft.trim();
    if (!textBody || !activeName || isSending) return;

    setIsSending(true);
    setError('');
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiver_name: activeName, text_body: textBody }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send your message.');
      setMessages((current) => [...current, result.message]);
      setDraft('');
    } catch (sendError) {
      setError(sendError.message || 'Unable to send your message.');
    } finally {
      setIsSending(false);
    }
  }

  function chooseUser(name) {
    setActiveName(name);
    setSearch('');
    setError('');
  }

  return (
    <main className="messages-page">
      <div className="messages-heading">
        <div>
          <p className="eyebrow">CAMPUS CONNECTIONS</p>
          <h1>Your messages</h1>
          <p>Make the hand-off feel easy.</p>
        </div>
        <span className="inbox-count">{conversationCount} <i>conversations</i></span>
      </div>
      {error && <p className="register-error" role="alert">{error}</p>}
      <section className="inbox-shell">
        <aside className="conversation-list">
          <div className="inbox-top">
            <h2>Inbox <span>{conversationCount}</span></h2>
            <button
              aria-label="Search users to start a new message"
              className="new-message"
              onClick={() => searchRef.current?.focus()}
              type="button"
            >＋</button>
          </div>
          <label className="inbox-search">
            <span>⌕</span>
            <input
              aria-label="Search users"
              id="message-user-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
              ref={searchRef}
              value={search}
            />
          </label>
          {isLoading ? (
            <p className="message-empty">Loading messages…</p>
          ) : search.trim() ? (
            isSearching ? <p className="message-empty">Searching users…</p> : userSearchError ? (
              <p className="message-empty" role="alert">{userSearchError}</p>
            ) : users.length ? users.map((otherUser) => (
              <button
                className={`conversation${activeName === otherUser.name ? ' active' : ''}`}
                key={otherUser.id}
                onClick={() => chooseUser(otherUser.name)}
                type="button"
              >
                <span className={`conversation-avatar ${getColor(otherUser.name)}`}>{getInitials(otherUser.name)}</span>
                <span className="conversation-main">
                  <strong>{otherUser.name}</strong>
                  <small>Start a conversation</small>
                </span>
              </button>
            )) : <p className="message-empty">No users found.</p>
          ) : conversations.length ? conversations.map(({ name, latest }) => (
            <button
              className={`conversation${activeName === name ? ' active' : ''}`}
              key={name}
              onClick={() => chooseUser(name)}
              type="button"
            >
              <span className={`conversation-avatar ${getColor(name)}`}>{getInitials(name)}</span>
              <span className="conversation-main">
                <strong>{name}</strong>
                {latest ? (
                  <em>{latest.sender_name === user?.name ? 'You: ' : ''}{latest.text_body}</em>
                ) : <small>Start a conversation</small>}
              </span>
              {latest && <span className="conversation-meta"><small>{formatTime(latest.send_at)}</small></span>}
            </button>
          )) : <p className="message-empty">Search for a user to start chatting.</p>}
        </aside>

        <div className="chat-panel">
          {activeName ? (
            <>
              <div className="chat-head">
                <span className={`conversation-avatar ${getColor(activeName)}`}>{getInitials(activeName)}</span>
                <div><strong>{activeName}</strong><small>MoveMate user</small></div>
              </div>
              <div className="chat-date"><span>MESSAGES</span></div>
              <div className="chat-messages">
                {activeMessages.length ? activeMessages.map((message, index) => {
                  const isMine = message.sender_name === user?.name;
                  return (
                    <div className={isMine ? 'message-mine' : 'message-theirs'} key={`${message.send_at}-${index}`}>
                      <p>{message.text_body}</p>
                      <small>{formatTime(message.send_at)}</small>
                    </div>
                  );
                }) : <p className="chat-empty">No messages yet. Say hello!</p>}
              </div>
              <form className="chat-compose" onSubmit={send}>
                <input
                  aria-label="Write a message"
                  maxLength={2000}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Write a message…"
                  value={draft}
                />
                <button className="send-message" disabled={isSending || !draft.trim()} type="submit" aria-label="Send message">↑</button>
              </form>
            </>
          ) : (
            <div className="chat-empty">
              <h2>Your conversations appear here.</h2>
              <p>Search for another user to start a chat.</p>
            </div>
          )}
        </div>
      </section>
      <p className="messages-note"><span>✳</span> Keep it friendly. Meet in a public spot on campus for the hand-off.</p>
    </main>
  );
}

export default function MessagesPage() {
  return <RequireLogin><MessagesContent /></RequireLogin>;
}
