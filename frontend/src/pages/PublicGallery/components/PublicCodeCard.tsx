import React from 'react';
import { Button, Card, CardActions, CardContent, CardMedia, Typography } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { getImageUrl } from '../../../utils/imageUtils';

export interface PublicCodeSummary {
  _id: string;
  title: string;
  image: string;
  user: { username: string };
  views: number;
  likes: string[];
  saves: string[];
}

interface Props {
  code: PublicCodeSummary;
  userId?: string;
  onLike: (id: string) => void;
  onSave: (id: string) => void;
}

const PublicCodeCard: React.FC<Props> = ({ code, userId, onLike, onSave }) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <CardMedia component="img" height="200" image={getImageUrl(code.image)} alt={code.title} sx={{ objectFit: 'cover' }} />
    <CardContent sx={{ flexGrow: 1 }}>
      <Typography variant="h6" noWrap>{code.title}</Typography>
      <Typography variant="body2" color="textSecondary">by {code.user.username}</Typography>
      <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
        👁 {code.views} views • ❤ {code.likes.length} likes
      </Typography>
    </CardContent>
    <CardActions>
      <Button size="small" startIcon={code.likes.includes(userId || '') ? <FavoriteIcon /> : <FavoriteBorderIcon />} onClick={() => onLike(code._id)}>
        Like
      </Button>
      <Button size="small" startIcon={code.saves.includes(userId || '') ? <BookmarkIcon /> : <BookmarkBorderIcon />} onClick={() => onSave(code._id)}>
        Save
      </Button>
    </CardActions>
  </Card>
);

export default PublicCodeCard;
