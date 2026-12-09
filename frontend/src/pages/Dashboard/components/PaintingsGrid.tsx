import React from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  Grid,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getImageUrl } from '../../../utils/imageUtils';
import { PaintingSummary } from '../../types';

interface Props {
  paintings: PaintingSummary[];
  onOpen: (paintingId: string) => void;
  onEdit: (painting: PaintingSummary) => void;
  onDelete: (painting: PaintingSummary) => void;
}

const PaintingsGrid: React.FC<Props> = ({ paintings, onOpen, onEdit, onDelete }) => (
  <Grid container spacing={3} sx={{ mt: 1 }}>
    {paintings.length === 0 ? (
      <Grid item xs={12}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="textSecondary">Нет раскрасок. Нажмите кнопку + чтобы добавить первую!</Typography>
        </Box>
      </Grid>
    ) : paintings.map((painting) => (
      <Grid item xs={12} sm={6} md={3} key={painting._id}>
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <Box sx={{ position: 'relative' }}>
            <CardMedia
              component="img"
              height="500"
              image={getImageUrl(painting.coverImage)}
              alt={painting.title}
              sx={{ objectFit: 'cover', cursor: 'pointer' }}
              onClick={() => onOpen(painting._id)}
            />
            <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-end' }}>
              <Box sx={{ backgroundColor: '#4CAF50', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                {painting.completedPages}/{painting.totalPages}
              </Box>
              {painting.isTemplate && <Chip label="В каталоге" size="small" color="primary" sx={{ fontWeight: 'bold' }} />}
            </Box>
          </Box>
          <CardContent sx={{ flexGrow: 1 }}>
            <Typography variant="h6" noWrap>{painting.title}</Typography>
          </CardContent>
          <CardActions>
            <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit(painting)}>Редактировать</Button>
            <Button size="small" color="error" startIcon={<DeleteOutlineIcon />} onClick={() => onDelete(painting)}>Удалить</Button>
          </CardActions>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export default PaintingsGrid;
