import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthCard from '../../components/auth/AuthCard';
import AuthHeader from '../../components/auth/AuthHeader';
import SignupForm from '../../components/auth/SignupForm';
import { getPostAuthRedirect } from '../../utils/inviteRedirect';

export default function SignupPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const redirectUrl = getPostAuthRedirect();
      navigate(redirectUrl, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <AuthCard>
      <AuthHeader />

      <div className="mt-6">
        <SignupForm />
      </div>
    </AuthCard>
  );
}
