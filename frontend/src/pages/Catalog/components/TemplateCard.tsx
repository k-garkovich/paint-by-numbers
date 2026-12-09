import React from 'react';
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  Typography
} from '@mui/material';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { getImageUrl } from '../../../utils/imageUtils';

export interface TemplateSummary {
  _id: string;
  title: string;
  coverImage: string;
  totalPages: number;
  pages?: unknown[];
}

interface Props {
  template: TemplateSummary;
  isCloning: boolean;
  onClone: (id: string) => void;
}

const TemplateCard: React.FC<Props> = ({ template, isCloning, onClone }) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <div style={{ position: 'relative' }}>
      <CardMedia
        component="img"
        height="400"
        image={getImageUrl(template.coverImage)}
        alt={template.title}
        sx={{ objectFit: 'cover' }}
      />
      <Chip
        label={`${template.totalPages} стр.`}
        size="small"
        sx={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontWeight: 'bold' }}
      />
    </div>
    <CardContent sx={{ flexGrow: 1 }}>
      <Typography variant="h6" noWrap>{template.title}</Typography>
      <Typography variant="caption" color="textSecondary">
        {template.pages?.length || 0} / {template.totalPages} страниц в каталоге
      </Typography>
    </CardContent>
    <CardActions>
      <Button
        variant="contained"
        size="small"
        fullWidth
        startIcon={<LibraryAddIcon />}
        onClick={() => onClone(template._id)}
        disabled={isCloning}
      >
        {isCloning ? 'Добавляем...' : 'Добавить себе'}
      </Button>
    </CardActions>
  </Card>
);

export default TemplateCard;
