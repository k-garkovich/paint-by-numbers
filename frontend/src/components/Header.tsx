import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { clearAuth } from '../store/slices/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useLogoutMutation } from '../services/queries';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Avatar
} from '@mui/material';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, refreshToken } = useAppSelector((state) => state.auth);
  const logoutMutation = useLogoutMutation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      if (refreshToken) await logoutMutation.mutateAsync(refreshToken);
    } catch {
      // Clear the local session even if the server token has already expired.
    } finally {
      queryClient.clear();
      dispatch(clearAuth());
      navigate('/login');
    }
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          🎨 Paint by Numbers
        </Typography>

        {isAuthenticated ? (
          <>
            <Button color="inherit" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button color="inherit" onClick={() => navigate('/gallery')}>
              Gallery
            </Button>
            <Button color="inherit" onClick={() => navigate('/catalog')}>
              Каталог
            </Button>

            <Button
              color="inherit"
              onClick={handleMenuOpen}
              sx={{ ml: 2 }}
            >
              <Avatar sx={{ width: 32, height: 32 }} />
            </Button>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleMenuClose}>{user?.username}</MenuItem>
              <MenuItem onClick={() => {
                navigate('/profile');
                handleMenuClose();
              }}>
                Profile
              </MenuItem>
              <MenuItem onClick={() => {
                handleLogout();
                handleMenuClose();
              }}>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          <>
            <Button color="inherit" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button color="inherit" onClick={() => navigate('/register')}>
              Register
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
