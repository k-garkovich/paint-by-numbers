import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  FormControlLabel,
  TextField,
  Typography
} from '@mui/material';

interface Props {
  open: boolean;
  isAdmin: boolean;
  title: string;
  totalPages: string;
  coverFile: File | null;
  fileError: string;
  isTemplate: boolean;
  createPages: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onTitleChange: (value: string) => void;
  onTotalPagesChange: (value: string) => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onTemplateChange: (checked: boolean) => void;
  onCreatePagesChange: (checked: boolean) => void;
}

const CreatePaintingDialog: React.FC<Props> = (props) => (
  <Dialog open={props.open} onClose={props.onClose} maxWidth="sm" fullWidth>
    <Box component="form" onSubmit={props.onSubmit} sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" gutterBottom>Добавить новую картину</Typography>
      {props.fileError && <Alert severity="error" sx={{ mb: 2 }}>{props.fileError}</Alert>}
      <TextField
        fullWidth label="Название" value={props.title}
        onChange={(event) => props.onTitleChange(event.target.value)} margin="normal"
        required placeholder="Введите название картины"
      />
      <TextField
        fullWidth label="Количество страниц" type="number" value={props.totalPages}
        onChange={(event) => props.onTotalPagesChange(event.target.value)} margin="normal"
        required placeholder="Введите количество страниц" inputProps={{ min: 1 }}
      />
      <FormControlLabel
        control={<Checkbox checked={props.createPages} onChange={(event) => props.onCreatePagesChange(event.target.checked)} />}
        label="Создать страницы" sx={{ mt: 1 }}
      />
      <Button variant="outlined" component="label" fullWidth sx={{ mt: 2 }}>
        Загрузить обложку
        <input hidden accept="image/*" type="file" onChange={props.onFileChange} />
      </Button>
      {props.coverFile && <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'green' }}>✓ Выбран файл: {props.coverFile.name}</Typography>}
      {props.isAdmin && (
        <FormControlLabel
          control={<Checkbox checked={props.isTemplate} onChange={(event) => props.onTemplateChange(event.target.checked)} />}
          label="Добавить в общий каталог" sx={{ mt: 1 }}
        />
      )}
      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
        <Button variant="outlined" onClick={props.onClose}>Отмена</Button>
        <Button variant="contained" type="submit" disabled={props.isSaving}>Создать</Button>
      </Box>
    </Box>
  </Dialog>
);

export default CreatePaintingDialog;
