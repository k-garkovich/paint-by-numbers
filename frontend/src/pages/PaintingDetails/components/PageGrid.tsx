import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Fab,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { getImageUrl } from '../../../utils/imageUtils';
import { PageStatus, PaintingPage } from '../../types';

const STATUS_CONFIG: Record<PageStatus, { bg: string }> = {
  not_started: { bg: '#ffffff' },
  in_progress: { bg: '#fff3e0' },
  completed: { bg: '#e8f5e9' }
};

interface Props {
  pages: PaintingPage[];
  isAdmin: boolean;
  canEditPages: boolean;
  onOpenPage: (pageId: string) => void;
  onAddPage: () => void;
  onEditPage: (page: PaintingPage) => void;
  onStatusChange: (pageId: string, status: PageStatus) => void;
  onToggleFavorite: (pageId: string) => void;
}

const PageGrid: React.FC<Props> = ({ pages, isAdmin, canEditPages, onOpenPage, onAddPage, onEditPage, onStatusChange, onToggleFavorite }) => (
  <>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Typography variant="h6">Страницы ({pages.length})</Typography>
      {isAdmin && <Button variant="contained" startIcon={<AddIcon />} onClick={onAddPage}>Добавить страницу</Button>}
    </Box>
    {pages.length === 0 ? (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="body1" color="textSecondary">Нет страниц. Нажмите «Добавить страницу» чтобы начать!</Typography>
      </Box>
    ) : (
      <Grid container spacing={2}>
        {pages.map((page) => {
          const status = page.status || (page.completed ? 'completed' : 'not_started');
          const cfg = STATUS_CONFIG[status];
          return (
            <Grid item xs={12} sm={6} md={2} key={page._id}>
              <Card sx={{ backgroundColor: cfg.bg }}>
                <Box sx={{ position: 'relative', cursor: 'pointer' }} onClick={() => onOpenPage(page._id)}>
                  <CardMedia component="img" height="300" image={getImageUrl(page.image)} alt={`Страница ${page.pageNumber}`} sx={{ objectFit: 'cover' }} />
                  <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
                    <Chip label={`№ ${page.pageNumber}`} size="small" sx={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontWeight: 'bold' }} />
                  </Box>
                  {!isAdmin && (
                    <IconButton
                      size="small"
                      sx={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.4)', '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' } }}
                      onClick={(event) => { event.stopPropagation(); onToggleFavorite(page._id); }}
                    >
                      {page.favorited ? <FavoriteIcon fontSize="small" sx={{ color: '#f44336' }} /> : <FavoriteBorderIcon fontSize="small" sx={{ color: '#fff' }} />}
                    </IconButton>
                  )}
                </Box>
                <CardContent sx={{ pb: 1 }}>
                  {page.title && <Typography variant="body2" fontWeight="bold" noWrap sx={{ mb: 2 }}>{page.title}</Typography>}
                  <FormControl fullWidth size="small">
                    <InputLabel>Статус</InputLabel>
                    <Select value={status} label="Статус" onChange={(event) => onStatusChange(page._id, event.target.value as PageStatus)}>
                      <MenuItem value="not_started">Не раскрашено</MenuItem>
                      <MenuItem value="in_progress">В процессе</MenuItem>
                      <MenuItem value="completed">Раскрашено</MenuItem>
                    </Select>
                  </FormControl>
                  {canEditPages && <Button size="small" startIcon={<EditIcon />} onClick={() => onEditPage(page)} sx={{ mt: 1 }} fullWidth>Изменить</Button>}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    )}
    {isAdmin && <Fab color="primary" aria-label="add page" sx={{ position: 'fixed', bottom: 16, right: 16 }} onClick={onAddPage}><AddIcon /></Fab>}
  </>
);

export default PageGrid;
