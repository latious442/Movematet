'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState('register');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setMessage('');
    setIsSubmitting(true);
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
    };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to continue.');
      form.reset();
      router.replace('/browse');
    } catch (submitError) {
      setError(submitError.message || 'Unable to continue.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    setMessage('');
  }

  async function handleLogout() {
    setError('');
    setMessage('');
    setIsLoggingOut(true);

    try {
      const response = await fetch('/api/auth/login', { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to log out.');
      setMessage('You have been logged out.');
      router.refresh();
    } catch (logoutError) {
      setError(logoutError.message || 'Unable to log out.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return <main className="auth-page"><section className="auth-visual"><Link href="/" className="auth-brand">DormMate<span>✳</span></Link><div className="auth-art"><div className="auth-shape shape-a"/><div className="auth-shape shape-b"/><div className="auth-scribble">good things<br/>live here <span>↗</span></div><div className="auth-orbit-object"><b/><i/><em/></div><div className="auth-orbit-star">✳</div></div><p>Less stuff in storage.<br/><strong>More of what you need.</strong></p><small>A student marketplace, made for your next move.</small></section><section className="auth-form-side"><div className="auth-card"><p className="eyebrow">YOUR CAMPUS, A LITTLE CLOSER</p><h1>{mode === 'register' ? 'Find your people.' : 'Welcome back.'}</h1><p className="auth-description">{mode === 'register' ? 'Join your campus community and make your next move easier.' : 'Pick up where you left off on MoveMate.'}</p><div className="auth-tabs"><button className={mode === 'register' ? 'active' : ''} onClick={() => changeMode('register')} type="button">Create account</button><button className={mode === 'login' ? 'active' : ''} onClick={() => changeMode('login')} type="button">Log in</button></div><form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && <label>Your name<input autoComplete="name" name="name" placeholder="What should we call you?" required/></label>}
          <label>University email<input autoComplete="email" name="email" placeholder="you@university.edu" required type="email"/></label>
          <label>Password<input autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength="8" name="password" placeholder="At least 8 characters" required type="password"/></label>
          {mode === 'register' && <label className="terms-check"><input required type="checkbox"/><span>I agree to keep our campus community kind and trustworthy.</span></label>}
          <button className="button button-green auth-submit" disabled={isSubmitting} type="submit">{isSubmitting ? 'Please wait…' : mode === 'register' ? 'Create my account' : 'Log in'} <span>↗</span></button>
        </form>{error && <p className="register-error" role="alert">{error}</p>}{message && <p className="register-message" role="status">{message}</p>}<p className="auth-footnote">Just browsing for now? <Link href="/browse">Explore listings</Link></p></div><p className="auth-legal">By continuing, you agree to our <a href="#terms">Community Guidelines</a> and <a href="#privacy">Privacy Policy</a>.</p>
        <button className="button button-danger" disabled={isLoggingOut} onClick={handleLogout} type="button">
          {isLoggingOut ? 'Logging out…' : 'Log out'}
        </button>
        </section></main>;
}
