import React from 'react';
import { Box, Card, CardContent, CardMedia, Grid, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { getImageUrl } from '../../../utils/imageUtils';
import { PageSummary } from '../../types';

interface Props {
  pages: PageSummary[];
  onOpenPage: (pageId: string) => void;
}

const FavoritePagesSection: React.FC<Props> = ({ pages, onOpenPage }) => {
  if (pages.length === 0) return null;

  return (
    <Box sx={{ mb: 5 }}>
      <Typography variant="h5" component="h2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <FavoriteIcon color="error" fontSize="small" /> Избранные страницы
      </Typography>
      <Grid container spacing={2}>
        {pages.map((page) => (
          <Grid item xs={6} sm={4} md={2} key={page._id}>
            <Card
              sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
              onClick={() => page.painting && onOpenPage(page._id)}
            >
              <CardMedia
                component="img"
                height="160"
                image={getImageUrl(page.image)}
                alt={`Страница ${page.pageNumber}`}
                sx={{ objectFit: 'cover' }}
              />
              <CardContent sx={{ py: 1, px: 1 }}>
                <Typography variant="caption" display="block" noWrap color="textSecondary">
                  {page.painting?.title}
                </Typography>
                <Typography variant="body2" fontWeight="bold">Стр. {page.pageNumber}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FavoritePagesSection;
