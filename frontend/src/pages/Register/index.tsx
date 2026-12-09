import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { getApiError, useRegisterMutation } from '../../services/queries';
import { Button, CircularProgress, TextField } from '@mui/material';
import AuthPageLayout from '../shared/AuthPageLayout';

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({ username: '', email: '', password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const registerMutation = useRegisterMutation();
  const registerError = registerMutation.error ? getApiError(registerMutation.error, 'Registration failed') : null;

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (registerError?.errors) {
      setFieldErrors(Object.fromEntries(registerError.errors.map((error) => [error.field, error.message])));
    }
  }, [registerError?.errors]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
    if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: '' });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFieldErrors({});
    registerMutation.reset();
    if (formData.password !== formData.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }
    registerMutation.mutate(formData);
  };

  return (
    <AuthPageLayout title="Register" error={registerError?.message} footerText="Already have an account?" footerLinkText="Login here" footerTo="/login">
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth label="Username" name="username" value={formData.username} onChange={handleChange}
          margin="normal" required error={!!fieldErrors.username} helperText={fieldErrors.username}
          disabled={registerMutation.isPending} inputProps={{ minLength: 3, maxLength: 30 }}
        />
        <TextField
          fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleChange}
          margin="normal" required error={!!fieldErrors.email} helperText={fieldErrors.email}
          disabled={registerMutation.isPending}
        />
        <TextField
          fullWidth label="Password" name="password" type="password" value={formData.password} onChange={handleChange}
          margin="normal" required error={!!fieldErrors.password} helperText={fieldErrors.password || 'Minimum 6 characters'}
          disabled={registerMutation.isPending} inputProps={{ minLength: 6 }}
        />
        <TextField
          fullWidth label="Confirm Password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange}
          margin="normal" required error={!!fieldErrors.confirmPassword} helperText={fieldErrors.confirmPassword}
          disabled={registerMutation.isPending}
        />
        <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }} disabled={registerMutation.isPending}>
          {registerMutation.isPending ? <CircularProgress size={24} /> : 'Sign Up'}
        </Button>
      </form>
    </AuthPageLayout>
  );
};

export default Register;
