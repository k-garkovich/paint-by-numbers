import React, { useState } from 'react';
import {
  Dialog,
  Box,
  Typography,
  Button,
  Autocomplete,
  TextField,
} from '@mui/material';

const CODE_OPTIONS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'a', 'b', 'c', 'd', 'e', 'f', 'h', 'j', 'k', 'm', 'n', 'p', 'q', 'r','s',  't', 'u', 'v', 'w', 'x', 'y', 'z',
  '§', '¶', '#', 'Δ', 'Σ', 'ɶ', 'ǁ', 'ȸ', 'ɷ', 'ƾ', 'Ɣ',
  '≠', '≈', '«', '»', '>', 'Ϫ',
  '£', '₪', 'ƺ', 'ʥ', '☼', '₼', '₸', '₾', 'Ɏ', 'ᴥ', '≉', 'ǂ', '?',
  'Ø', 'Ħ', 'Ɨ',
  'Ж', 'φ', 'Ѫ', 'ϟ',
  'ҩ', 'Ѧ', 'Ω',
  '♂', '♀', '♣', '♠', '♥', '♦', '♫', '♪',
  '◊', '□', 'Њ', 'Ʉ', '¥', 'ѱ', '$',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'i',
];

interface AddData {
  colorCode: string;
  hexColor: string;
  markerNumber: string;
  markerType: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (data: AddData) => Promise<void>;
  usedCodes?: string[];
}

const AddColorCodeDialog: React.FC<Props> = ({ open, onClose, onAdd, usedCodes = [] }) => {
  const [hex, setHex] = useState('#ff0000');
  const [code, setCode] = useState('');
  const [marker, setMarker] = useState('');
  const [markerType, setMarkerType] = useState('');
  const [adding, setAdding] = useState(false);

  console.log(CODE_OPTIONS)

  const handleAdd = async () => {
    if (!code.trim()) return;
    setAdding(true);
    await onAdd({ colorCode: code.trim(), hexColor: hex, markerNumber: marker.trim(), markerType: markerType.trim() });
    setCode('');
    setMarker('');
    setMarkerType('');
    setHex('#ff0000');
    setAdding(false);
  };

  const handleClose = () => {
    setCode('');
    setMarker('');
    setMarkerType('');
    setHex('#ff0000');
    onClose();
  };

  console.log(CODE_OPTIONS)

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Добавить цветовой код</Typography>      
        <Autocomplete
          freeSolo
          options={CODE_OPTIONS.filter(o => !usedCodes.includes(o))}
          value={code}
          onChange={(_, newValue) => setCode(newValue ?? '')}
          onInputChange={(_, newValue) => setCode(newValue)}
          renderOption={(props, option) => (
            <Box component="li" {...props} sx={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>
              {option}
            </Box>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Код"
              margin="dense"
              required
              autoFocus
              inputProps={{ ...params.inputProps, style: { fontFamily: 'monospace', fontSize: '1.1rem' } }}
            />
          )}
        />

        <Box sx={{ mb: 2, mt: 1 }}>
          <Typography variant="body2" gutterBottom>Цвет</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <input
              type="color"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              style={{ width: 56, height: 40, border: 'none', cursor: 'pointer', borderRadius: 4 }}
            />
            <Box
              sx={{
                flex: 1,
                height: 40,
                borderRadius: 1,
                backgroundColor: hex,
                border: '1px solid rgba(0,0,0,0.2)',
              }}
            />
            <Typography variant="body2" fontFamily="monospace">{hex}</Typography>
          </Box>
        </Box>

        <TextField
          fullWidth
          label="Номер маркера (опционально)"
          value={marker}
          onChange={(e) => setMarker(e.target.value)}
          margin="dense"
        />
        <TextField
          fullWidth
          label="Тип маркера (опционально)"
          value={markerType}
          onChange={(e) => setMarkerType(e.target.value)}
          margin="dense"
          placeholder="Например: Guangna, Languo"
        />

        <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button onClick={handleClose}>Отмена</Button>
          <Button
            variant="contained"
            onClick={handleAdd}
            disabled={!code.trim() || adding}
          >
            {adding ? 'Добавление...' : 'Добавить'}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

export default AddColorCodeDialog;
