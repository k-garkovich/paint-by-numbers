import React from 'react';
import { Alert, Box, Button, Dialog, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import { PageStatus } from '../../types';

interface Props {
  open: boolean;
  number: string;
  title: string;
  status: PageStatus;
  imageFile: File | null;
  error: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onNumberChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onStatusChange: (value: PageStatus) => void;
  onImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const EditPaintingPageDialog: React.FC<Props> = (props) => (
  <Dialog open={props.open} onClose={props.onClose} maxWidth="sm" fullWidth>
    <Box component="form" onSubmit={props.onSubmit} sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Редактировать страницу</Typography>
      {props.error && <Alert severity="error" sx={{ mb: 2 }}>{props.error}</Alert>}
      <TextField fullWidth label="Номер страницы" value={props.number} onChange={(event) => props.onNumberChange(event.target.value)} margin="normal" required placeholder="например: 1, 1-1, 1a" />
      <TextField fullWidth label="Заголовок" value={props.title} onChange={(event) => props.onTitleChange(event.target.value)} margin="normal" placeholder="Название страницы (необязательно)" />
      <FormControl fullWidth margin="normal">
        <InputLabel>Статус</InputLabel>
        <Select value={props.status} label="Статус" onChange={(event) => props.onStatusChange(event.target.value as PageStatus)}>
          <MenuItem value="not_started">Не раскрашено</MenuItem>
          <MenuItem value="in_progress">В процессе</MenuItem>
          <MenuItem value="completed">Раскрашено</MenuItem>
        </Select>
      </FormControl>
      <Button variant="outlined" component="label" fullWidth sx={{ mt: 2 }}>
        Заменить фото (необязательно)
        <input hidden accept="image/*" type="file" onChange={props.onImageChange} />
      </Button>
      {props.imageFile && <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'green' }}>✓ {props.imageFile.name}</Typography>}
      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
        <Button variant="outlined" onClick={props.onClose}>Отмена</Button>
        <Button variant="contained" type="submit" disabled={props.saving}>{props.saving ? 'Сохранение...' : 'Сохранить'}</Button>
      </Box>
    </Box>
  </Dialog>
);

export default EditPaintingPageDialog;
