import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';
import AuthCard from '../../components/auth/AuthCard';
import AuthHeader from '../../components/auth/AuthHeader';
import SignupForm from '../../components/auth/SignupForm';
import { getPostAuthRedirect } from '../../utils/inviteRedirect';

/**
 * SignupPage component
 * 
 * WHY it exists:
 * Serves as the Composition Root for the Signup view.
 * Composes AuthLayout, AuthCard, AuthHeader, and SignupForm.
 * 
 * DESIGN SPEC:
 * Fully matches the split-screen layout from the mockup with clean container structure,
 * brand headers, input fields, checkboxes, submit buttons, dividers, and redirect pathways.
 */
export default function SignupPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // If the user is already authenticated
    // redirect them to their intended destination or dashboard.
    if (isAuthenticated) {
      const redirectUrl = getPostAuthRedirect();
      navigate(redirectUrl, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader />
        
        {/* Form panel spacing container */}
        <div className="mt-8">
          <SignupForm />
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
