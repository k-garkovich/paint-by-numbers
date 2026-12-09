import React, { useState } from 'react';
import { Box, Typography, TextField, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { isLight } from '../utils/printColorCodes';

export interface ColorCode {
  _id: string;
  colorCode: string;
  hexColor: string;
  markerNumber: string;
  markerType: string;
}

interface SaveData {
  markerNumber: string;
  markerType: string;
  hexColor?: string;
  colorCode?: string;
}

interface Props {
  cc: ColorCode;
  isAdmin?: boolean;
  onDelete: (id: string) => void;
  onSave: (id: string, data: SaveData) => Promise<void>;
}

const ColorCodeItem: React.FC<Props> = ({ cc, isAdmin, onDelete, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editMarker, setEditMarker] = useState('');
  const [editMarkerType, setEditMarkerType] = useState('');
  const [editHex, setEditHex] = useState('');
  const [editCode, setEditCode] = useState('');

  const startEdit = () => {
    setEditMarker(cc.markerNumber || '');
    setEditMarkerType(cc.markerType || '');
    setEditHex(cc.hexColor || '#ff0000');
    setEditCode(cc.colorCode || '');
    setEditing(true);
  };

  const saveEdit = async () => {
    const data: SaveData = { markerNumber: editMarker, markerType: editMarkerType };
    if (isAdmin) {
      data.hexColor = editHex;
      data.colorCode = editCode;
    }
    await onSave(cc._id, data);
    setEditing(false);
  };

  const displayHex = editing && isAdmin ? editHex : cc.hexColor;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 0.5,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: displayHex + '22',
      }}
    >
      {/* Color square / color picker for admin */}
      {editing && isAdmin ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          <input
            type="color"
            value={editHex}
            onChange={(e) => setEditHex(e.target.value)}
            style={{ width: 35, height: 35, border: 'none', cursor: 'pointer', borderRadius: 4, padding: 0 }}
          />
        </Box>
      ) : (
        <Box
          sx={{
            width: 35,
            height: 35,
            borderRadius: 1,
            backgroundColor: cc.hexColor,
            flexShrink: 0,
            border: '1px solid rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            variant="caption"
            fontWeight="bold"
            sx={{ color: isLight(cc.hexColor) ? '#000' : '#fff', fontSize: '13px', lineHeight: 1 }}
          >
            {cc.colorCode}
          </Typography>
        </Box>
      )}

      {/* Editable fields */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {editing ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {isAdmin && (
              <TextField
                size="small"
                value={editCode}
                onChange={(e) => setEditCode(e.target.value)}
                placeholder="Код (1, 2, a, b...)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEdit();
                  if (e.key === 'Escape') setEditing(false);
                }}
              />
            )}
            <TextField
              size="small"
              autoFocus
              value={editMarker}
              onChange={(e) => setEditMarker(e.target.value)}
              placeholder="Номер маркера"
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveEdit();
                if (e.key === 'Escape') setEditing(false);
              }}
            />
            <TextField
              size="small"
              value={editMarkerType}
              onChange={(e) => setEditMarkerType(e.target.value)}
              placeholder="Тип маркера"
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveEdit();
                if (e.key === 'Escape') setEditing(false);
              }}
            />
          </Box>
        ) : (
          <Box sx={{ cursor: 'text' }} onClick={startEdit}>
            <Typography variant="body2" color={cc.markerNumber ? 'textPrimary' : 'textSecondary'} noWrap>
              {cc.markerNumber || '—'}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Marker type */}
      {!editing && cc.markerType && (
        <Typography variant="caption" color="textSecondary" sx={{ flexShrink: 0, maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {cc.markerType}
        </Typography>
      )}

      <div style={{ display: 'flex', flexDirection:  editing ? 'column' : 'row', alignItems: 'center', gap: 12 }}>
         {/* Actions */}
      {editing ? (
        <>
          <Tooltip title="Сохранить">
            <IconButton size="small" color="primary" onClick={saveEdit}>
              <CheckIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Отмена">
            <IconButton size="small" onClick={() => setEditing(false)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      ) : (
        <Tooltip title="Редактировать">
          <IconButton size="small" onClick={startEdit}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {isAdmin && (
        <Tooltip title="Удалить">
          <IconButton size="small" color="error" onClick={() => setConfirmOpen(true)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      </div>
     

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Удалить цветовой код?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Код <strong>{cc.colorCode}</strong> будет удалён безвозвратно.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Отмена</Button>
          <Button color="error" variant="contained" onClick={() => { setConfirmOpen(false); onDelete(cc._id); }}>
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ColorCodeItem;
