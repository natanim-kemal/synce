'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { AuthCover } from '@/components/auth-cover';
import { Field, Icon } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(email.trim(), password);
      router.replace('/library');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCover heading="Create your account" sub="One account for every device you read on.">
      <button
        type="button"
        className="btn btn--google"
        onClick={() => setError('Google sign-up is not available yet. Use email and password.')}
      >
        <Icon name="google-logo" /> Continue with Google
      </button>
      <div className="cover-or">or with email</div>
      <Field dark icon="envelope-simple" placeholder="Email" value={email} onChange={setEmail} />
      <Field dark icon="lock-key" placeholder="Password" type="password" value={password} onChange={setPassword} onEnter={submit} />
      {error ? <p className="form-error">{error}</p> : null}
      <button type="button" className="btn btn--primary btn--block" onClick={submit} disabled={busy}>
        {busy ? 'Creating account...' : 'Create account'}
      </button>
      <div className="cover-foot">
        Already have an account? <Link href="/login">Log in</Link>
      </div>
    </AuthCover>
  );
}
