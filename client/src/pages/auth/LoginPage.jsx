import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';
import AuthCard from '../../components/auth/AuthCard';
import AuthHeader from '../../components/auth/AuthHeader';
import TextInput from '../../components/auth/TextInput';
import PasswordInput from '../../components/auth/PasswordInput';
import { getPostAuthRedirect } from '../../utils/inviteRedirect';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login, googleLogin, getCurrentUser, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const redirectUrl = getPostAuthRedirect();
      navigate(redirectUrl, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const token = queryParams.get('token');
    const error = queryParams.get('error');

    if (token) {
      localStorage.setItem('token', token);
      setIsLoading(true);
      getCurrentUser()
        .then((user) => {
          if (user) {
            toast.success('Signed in successfully with Google!');
            const redirectUrl = getPostAuthRedirect();
            sessionStorage.removeItem('redirectUrl');
            navigate(redirectUrl, { replace: true });
          } else {
            toast.error('Session verification failed.');
          }
        })
        .catch((err) => {
          toast.error(err.response?.data?.message || 'Failed to complete Google sign-in');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else if (error) {
      toast.error(
        error === 'GoogleAuthFailed'
          ? 'Google authentication failed.'
          : 'An error occurred during authentication.'
      );
    }
  }, [navigate, getCurrentUser]);

  const handleGoogleLogin = () => {
    const redirectUrl = getPostAuthRedirect();
    if (redirectUrl) {
      sessionStorage.setItem('redirectUrl', redirectUrl);
    }
    googleLogin();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const nextErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Password is required';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      toast.error('Please check your email and password');
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const result = await login(trimmedEmail, password);
      if (result && result.success) {
        toast.success('Signed in successfully!');
        const redirectUrl = getPostAuthRedirect();
        navigate(redirectUrl);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader
          title="Welcome back"
          subtitle="Sign in to continue managing your projects and notes."
        />

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <TextInput
            id="email"
            name="email"
            type="email"
            label="Email Address"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="name@company.com"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={fieldErrors.email}
          />

          <div className="space-y-1">
            <PasswordInput
              id="password"
              name="password"
              label="Password"
              autoComplete="current-password"
              enterKeyHint="done"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={fieldErrors.password}
            />
            <div className="flex items-center justify-between pt-1">
              <label htmlFor="rememberMe" className="flex cursor-pointer items-center gap-2">
                <input
                  id="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe((v) => !v)}
                  className="h-4 w-4 rounded-[var(--dn-radius-sm)] border-[var(--dn-border-strong)] accent-[var(--dn-brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                />
                <span className="select-none text-xs font-medium text-[var(--dn-text-secondary)]">
                  Remember me
                </span>
              </label>

              <a
                href="#"
                className="text-xs font-medium text-[var(--dn-brand-primary)] underline-offset-2 hover:underline"
              >
                Forgot password?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading || undefined}
            className="dn-button flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary)] text-sm font-medium text-[var(--dn-brand-primary-fg)] shadow-[var(--dn-shadow-xs)] transition-colors duration-[var(--dn-duration-fast)] hover:bg-[var(--dn-brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dn-bg-surface)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={15} className="dn-spin" aria-hidden="true" />
                <span>Signing In…</span>
              </span>
            ) : (
              'Sign In'
            )}
          </button>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="dn-button flex h-10 w-full items-center justify-center gap-2.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign In with Google</span>
          </button>
        </form>

        <div className="relative my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--dn-border-subtle)]" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
            Or
          </span>
          <div className="h-px flex-1 bg-[var(--dn-border-subtle)]" />
        </div>

        <Link
          to={`/signup${window.location.search}`}
          className="flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          Create Account
        </Link>

        <p className="mt-4 text-center text-xs text-[var(--dn-text-muted)]">
          Don&apos;t have an account?{' '}
          <Link
            to={`/signup${window.location.search}`}
            className="font-medium text-[var(--dn-brand-primary)] underline-offset-2 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
}
