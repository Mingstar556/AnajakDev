import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GoogleSignInModal } from '../components/GoogleSignInModal';
import { GoogleIcon } from '../components/BrandIcons';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ mode }) {
  const { loginWithEmail, signupWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const isSignup = mode === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isSignup && !name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await signupWithEmail(name, email);
      } else {
        await loginWithEmail(email);
      }
      navigate('/home');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#141519] text-[#f5f6f8] relative overflow-x-clip">
      <div className="bubble-orb w-80 h-80 bg-[#7c8cff]/14 top-12 -left-20" />

      <main className="max-w-md mx-auto px-4 pt-28 pb-20">
        <div className="glass-card p-8 border-white/15 fade-up">
          <h1 className="font-display text-2xl font-bold text-[#f2f0eb]">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-1.5 text-sm text-[#a29e95]">
            {isSignup
              ? 'Start generating video, images, and voice tracks.'
              : 'Sign in to access your workspace.'}
          </p>

          <button
            type="button"
            onClick={() => setGoogleOpen(true)}
            className="btn-obsidian w-full min-h-[44px] py-2.5 mt-6 text-sm font-semibold"
          >
            <GoogleIcon size={16} />
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-[#6c6860]">
            <span className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {isSignup && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
              />
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
            />

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full py-2.5 mt-1 text-sm"
            >
              <span>{submitting ? 'Please wait...' : isSignup ? 'Sign up' : 'Log in'}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#a29e95]">
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="text-[#dfc07c] hover:underline font-medium"
            >
              {isSignup ? 'Log in' : 'Create account'}
            </Link>
          </p>
        </div>
      </main>

      <GoogleSignInModal
        open={googleOpen}
        onClose={() => setGoogleOpen(false)}
        onSelectAccount={async (account) => {
          await loginWithGoogle(account);
          setGoogleOpen(false);
          navigate('/home');
        }}
      />
    </div>
  );
}
