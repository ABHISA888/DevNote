import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPostAuthRedirect } from '../../utils/inviteRedirect';

import TextInput from './TextInput';
import PasswordInput from './PasswordInput';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import TermsCheckbox from './TermsCheckbox';
import SubmitButton from './SubmitButton';

const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, { message: 'Full name must be at least 3 characters' }),
    email: z
      .string()
      .trim()
      .min(1, { message: 'Email address is required' })
      .email({ message: 'Please enter a valid email address' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' })
      .regex(/[A-Z]/, { message: 'Must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'Must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'Must contain at least one special character' }),
    confirmPassword: z.string().min(1, { message: 'Please confirm your password' }),
    terms: z.literal(true, {
      errorMap: () => ({ message: 'You must agree to the Terms and Privacy Policy' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function SignupForm() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const passwordValue = watch('password', '');

  const onSubmit = async (data) => {
    if (isSubmitting) return;
    try {
      const result = await registerUser(data.fullName, data.email, data.password);
      if (result && result.success) {
        toast.success('Account created successfully!');
        reset();
        const redirectUrl = getPostAuthRedirect();
        navigate(redirectUrl);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Registration failed. Email might already be registered.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextInput
        label="Full Name"
        id="fullName"
        autoComplete="name"
        enterKeyHint="next"
        placeholder="Jane Doe"
        required
        {...register('fullName')}
        error={errors.fullName}
      />

      <TextInput
        label="Email Address"
        id="email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        enterKeyHint="next"
        placeholder="jane@company.com"
        required
        {...register('email')}
        error={errors.email}
      />

      <div>
        <PasswordInput
          label="Password"
          id="password"
          autoComplete="new-password"
          enterKeyHint="next"
          placeholder="••••••••"
          required
          {...register('password')}
          error={errors.password}
        />
        <PasswordStrengthIndicator value={passwordValue} />
      </div>

      <PasswordInput
        label="Confirm Password"
        id="confirmPassword"
        autoComplete="new-password"
        enterKeyHint="done"
        placeholder="••••••••"
        required
        {...register('confirmPassword')}
        error={errors.confirmPassword}
      />

      <TermsCheckbox id="terms" {...register('terms')} error={errors.terms} />

      <div className="pt-1">
        <SubmitButton isLoading={isSubmitting}>Create Account</SubmitButton>
      </div>

      <div className="relative my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--dn-border-subtle)]" />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
          Or
        </span>
        <div className="h-px flex-1 bg-[var(--dn-border-subtle)]" />
      </div>

      <Link
        to={`/login${window.location.search}`}
        className="flex h-10 w-full items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-sm font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
      >
        Sign In to Existing Account
      </Link>
    </form>
  );
}
