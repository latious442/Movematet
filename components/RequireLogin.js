'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function RequireLogin({ children }) {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/session', { cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to verify your login.');
        if (isCurrent) setStatus(result.user ? 'authenticated' : 'anonymous');
      } catch (sessionError) {
        if (isCurrent) {
          setError(sessionError.message || 'Unable to verify your login.');
          setStatus('error');
        }
      }
    }

    checkSession();
    return () => {
      isCurrent = false;
    };
  }, [retry]);

  if (status === 'authenticated') return children;

  if (status === 'error') {
    return (
      <main className="account-required">
        <p className="eyebrow">LOGIN CHECK</p>
        <h1>We couldn’t verify your account.</h1>
        <p className="account-copy">{error}</p>
        <button className="button button-light" onClick={() => setRetry((value) => value + 1)} type="button">
          Try again
        </button>
      </main>
    );
  }

  if (status === 'checking') {
    return (
      <main className="account-required" aria-live="polite">
        <p className="eyebrow">CHECKING ACCESS</p>
        <p className="account-copy">Please wait…</p>
      </main>
    );
  }

  return (
    <main className="account-required">
      <span className="account-lock" aria-hidden="true">✳</span>
      <p className="eyebrow">ACCOUNT REQUIRED</p>
      <h1>Log in to continue.</h1>
      <p className="account-copy">Register or log in to use this feature.</p>
      <Link className="button button-green" href="/register">Register or log in <span>↗</span></Link>
    </main>
  );
}
