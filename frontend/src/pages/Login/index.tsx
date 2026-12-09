import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { getApiError, useLoginMutation } from '../../services/queries';
import { Button, CircularProgress, TextField } from '@mui/material';
import AuthPageLayout from '../shared/AuthPageLayout';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const loginMutation = useLoginMutation();
  const loginError = loginMutation.error ? getApiError(loginMutation.error, 'Login failed') : null;

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (loginError?.errors) {
      setFieldErrors(Object.fromEntries(loginError.errors.map((error) => [error.field, error.message])));
    }
  }, [loginError?.errors]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFieldErrors({});
    loginMutation.reset();
    loginMutation.mutate(formData);
  };

  return (
    <AuthPageLayout title="Login" error={loginError?.message} footerText="Don't have an account?" footerLinkText="Register here" footerTo="/register">
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth label="Email" name="email" type="email" value={formData.email}
          onChange={(event) => setFormData({ ...formData, email: event.target.value })}
          margin="normal" required error={!!fieldErrors.email} helperText={fieldErrors.email}
          disabled={loginMutation.isPending}
        />
        <TextField
          fullWidth label="Password" name="password" type="password" value={formData.password}
          onChange={(event) => setFormData({ ...formData, password: event.target.value })}
          margin="normal" required error={!!fieldErrors.password} helperText={fieldErrors.password}
          disabled={loginMutation.isPending}
        />
        <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }} disabled={loginMutation.isPending}>
          {loginMutation.isPending ? <CircularProgress size={24} /> : 'Sign In'}
        </Button>
      </form>
    </AuthPageLayout>
  );
};

export default Login;
