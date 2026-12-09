import React from 'react';
import { Box, Rating, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

interface Props {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const PageRating: React.FC<Props> = ({ value, onChange, disabled = false }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
    <Typography variant="body2">Рейтинг:</Typography>
    <Rating
      name="page-rating"
      value={value}
      max={5}
      icon={<FavoriteIcon fontSize="inherit" />}
      emptyIcon={<FavoriteBorderIcon fontSize="inherit" />}
      onChange={(_, newValue) => onChange(newValue || 0)}
      disabled={disabled}
      aria-label="Рейтинг страницы от 0 до 5"
    />
  </Box>
);

export default PageRating;
