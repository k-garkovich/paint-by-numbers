import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Container, Link, Paper, Typography } from '@mui/material';

interface Props {
  title: string;
  error?: string;
  footerText: string;
  footerLinkText: string;
  footerTo: string;
  children: React.ReactNode;
}

const AuthPageLayout: React.FC<Props> = ({ title, error, footerText, footerLinkText, footerTo, children }) => (
  <Container maxWidth="sm">
    <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Typography variant="h4" component="h1" gutterBottom>{title}</Typography>
      <Paper sx={{ p: 4, width: '100%', mt: 2 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {children}
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2">
            {footerText}{' '}
            <Link component={RouterLink} to={footerTo} color="primary">{footerLinkText}</Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  </Container>
);

export default AuthPageLayout;
