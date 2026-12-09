import React, { useEffect, useState } from 'react';
import {
  Dialog,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
} from '@mui/material';
import { validateImageFile } from '../utils/imageUtils';

interface SaveData {
  title: string;
  pageNumber: string;
  imageFile: File | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialTitle: string;
  initialPageNumber: string | number;
  onSave: (data: SaveData) => Promise<void>;
}

const EditPageDialog: React.FC<Props> = ({
  open,
  onClose,
  initialTitle,
  initialPageNumber,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [pageNumber, setPageNumber] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(initialTitle);
      setPageNumber(String(initialPageNumber));
      setImageFile(null);
      setError('');
    }
  }, [open, initialTitle, initialPageNumber]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Неверный файл');
      setImageFile(null);
    } else {
      setError('');
      setImageFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageNumber) {
      setError('Укажите номер страницы');
      return;
    }
    setSaving(true);
    await onSave({ title, pageNumber, imageFile });
    setSaving(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Редактировать страницу</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <TextField
          fullWidth
          label="Номер страницы"
          type="text"
          value={pageNumber}
          onChange={(e) => setPageNumber(e.target.value)}
          margin="normal"
          required
          placeholder="например: 1, 1-1, 1a"
        />

        <TextField
          fullWidth
          label="Заголовок"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          margin="normal"
          placeholder="Название страницы (необязательно)"
        />

        <Button variant="outlined" component="label" fullWidth sx={{ mt: 2 }}>
          Заменить фото (необязательно)
          <input hidden accept="image/*" type="file" onChange={handleFileChange} />
        </Button>
        {imageFile && (
          <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'green' }}>
            ✓ {imageFile.name}
          </Typography>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={onClose}>Отмена</Button>
          <Button variant="contained" type="submit" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

export default EditPageDialog;
