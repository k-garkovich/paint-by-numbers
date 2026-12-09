import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Slider, Typography } from '@mui/material';

interface Props {
  open: boolean;
  downloading: boolean;
  background: File | null;
  opacity: number;
  onBackgroundChange: (file: File | null) => void;
  onOpacityChange: (opacity: number) => void;
  onClose: () => void;
  onDownload: () => void;
}

const DownloadSettingsDialog: React.FC<Props> = ({ open, downloading, background, opacity, onBackgroundChange, onOpacityChange, onClose, onDownload }) => (
  <Dialog open={open} onClose={() => !downloading && onClose()} maxWidth="xs" fullWidth>
    <DialogTitle>Настройки скачивания</DialogTitle>
    <DialogContent>
      <Button variant="outlined" component="label" fullWidth sx={{ mt: 1 }}>
        {background ? background.name : 'Добавить фон'}
        <input hidden type="file" accept="image/*" onChange={(event) => onBackgroundChange(event.target.files?.[0] || null)} />
      </Button>
      <Typography variant="body2" sx={{ mt: 3 }}>Прозрачность фона: {opacity}%</Typography>
      <Slider value={opacity} min={5} max={60} step={5} valueLabelDisplay="auto" onChange={(_, value) => onOpacityChange(value as number)} />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose} disabled={downloading}>Отмена</Button>
      <Button onClick={onDownload} variant="contained" disabled={downloading}>{downloading ? 'Подготовка...' : 'Скачать PNG'}</Button>
    </DialogActions>
  </Dialog>
);

export default DownloadSettingsDialog;
